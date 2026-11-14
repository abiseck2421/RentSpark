const express = require('express');
const router = express.Router();
const pool = require('../db');
const { destroyAssets, isConfigured } = require('../lib/cloudinary');
const {
  getImagesForProperty,
  getCoversForProperties,
  findPersistedPublicIds,
  insertImages,
  validateImagesForCreate
} = require('../lib/propertyImages');

// Pending and Confirmed bookings both hold their dates (see routes/bookings.js),
// so the calendar must strike them out as well.
const BLOCKING_STATUSES = ['Pending', 'Confirmed'];

/**
 * Returns the date ranges already taken for a property as plain YYYY-MM-DD
 * strings. DATE_FORMAT keeps the values timezone-independent, and a NULL
 * move_out_date (open-ended rental) stays NULL so the client can treat every
 * date from move-in onwards as booked.
 */
async function getBookedRangesForProperty(propertyId) {
  const [rows] = await pool.execute(
    `SELECT DATE_FORMAT(move_in_date, '%Y-%m-%d') AS move_in_date,
            DATE_FORMAT(move_out_date, '%Y-%m-%d') AS move_out_date
     FROM bookings
     WHERE property_id = ?
       AND status IN (?, ?)
     ORDER BY move_in_date ASC`,
    [propertyId, ...BLOCKING_STATUSES]
  );

  return rows;
}

// GET /api/properties
router.get('/', async (req, res) => {
  try {
    const { type, maxPrice, available, limit } = req.query;

    let query = `SELECT p.*, GROUP_CONCAT(a.name ORDER BY a.name SEPARATOR '||') as amenities_str
                 FROM properties p
                 LEFT JOIN property_amenities pa ON p.id = pa.property_id
                 LEFT JOIN amenities a ON pa.amenity_id = a.id`;
    const conditions = [];
    const params = [];

    if (type) {
      conditions.push('p.type = ?');
      params.push(type);
    }

    if (maxPrice) {
      conditions.push('p.price <= ?');
      params.push(Number(maxPrice));
    }

    if (available !== undefined) {
      conditions.push('p.available = ?');
      params.push(available === 'true' ? 1 : 0);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' GROUP BY p.id ORDER BY p.price ASC';

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return res.status(400).json({ success: false, error: 'Limit must be an integer between 1 and 50.' });
      }

      query += ' LIMIT ?';
      params.push(parsedLimit);
    }

    const [rows] = await pool.query(query, params);

    // Unfiltered row count, so the client can tell "the database has no
    // properties at all" apart from "the filters (or the available flag)
    // excluded everything". Deliberately counts the whole table rather than
    // reusing `conditions`, so the meaning of `total` never changes with the
    // request. Purely additive: `data` and its contents are untouched.
    const [[countRow]] = await pool.query('SELECT COUNT(*) AS total FROM properties');
    const total = Number(countRow.total);

    const covers = await getCoversForProperties(rows.map(row => row.id));

    const formattedRows = rows.map(({ amenities_str, ...rest }) => ({
      ...rest,
      image: covers.get(rest.id) ?? null,
      available: Boolean(rest.available),
      amenities: amenities_str ? amenities_str.split('||') : []
    }));

    res.json({ success: true, data: formattedRows, total });
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ success: false, error: 'Internal server error while fetching properties.' });
  }
});

// GET /api/properties/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(a.name ORDER BY a.name SEPARATOR '||') as amenities_str
       FROM properties p
       LEFT JOIN property_amenities pa ON p.id = pa.property_id
       LEFT JOIN amenities a ON pa.amenity_id = a.id
       WHERE p.id = ?
       GROUP BY p.id`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    const { amenities_str, ...property } = rows[0];
    property.available = Boolean(property.available);
    property.amenities = amenities_str ? amenities_str.split('||') : [];

    const images = await getImagesForProperty(property.id);
    property.images = images;
    property.image = images.length ? images[0].thumbnail_url : null;
    property.booked_ranges = await getBookedRangesForProperty(property.id);

    res.json({ success: true, data: property });
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

const VALID_TYPES = ['Apartment', 'House', 'Room', 'PG'];
const VALID_BATHROOM_TYPES = ['Private', 'Shared'];
const VALID_FURNISHED = ['Fully Furnished', 'Semi Furnished', 'Unfurnished'];

/**
 * Deletes the Cloudinary assets for a property that failed to persist.
 *
 * Only ids this server minted are eligible, and any id already present in
 * property_images is spared so a re-sent asset belonging to an earlier property
 * is never destroyed. Deletion is always by explicit public_id, never by folder
 * prefix. Errors are logged and swallowed because this runs while the original
 * failure is already propagating.
 */
async function cleanupUploadedAssets(publicIds) {
  if (!publicIds.length) return;

  if (!isConfigured) {
    console.warn(`[properties] cannot clean up ${publicIds.length} uploaded asset(s): Cloudinary is not configured.`);
    return;
  }

  try {
    const persisted = await findPersistedPublicIds(publicIds);
    const orphans = publicIds.filter(publicId => !persisted.has(publicId));

    if (orphans.length === 0) {
      return;
    }

    const { destroyed, failures } = await destroyAssets(orphans);
    console.warn(`[properties] rolled back, cleaned up ${destroyed}/${orphans.length} uploaded asset(s)${failures.length ? `, ${failures.length} failed` : ''}.`);
  } catch (cleanupError) {
    console.error('[properties] asset cleanup failed:', cleanupError.message);
  }
}

// POST /api/properties
router.post('/', async (req, res) => {
  let connection;
  let imageRows = [];

  try {
    const { title, location, full_address, type, price, advance_amount, bedrooms, bathrooms, bathroom_type, furnished, amenities, description, lat, lng, images } = req.body;

    const errors = [];

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.push('title is required');
    } else if (title.trim().length > 80) {
      errors.push('title must be at most 80 characters');
    }

    if (!location || typeof location !== 'string' || location.trim().length === 0) {
      errors.push('location is required');
    } else if (location.trim().length > 50) {
      errors.push('location must be at most 50 characters');
    }

    if (full_address !== undefined && full_address !== null && typeof full_address !== 'string') {
      errors.push('full_address must be a string');
    } else if (full_address && full_address.trim().length > 250) {
      errors.push('full_address must be at most 250 characters');
    }

    let parsedLat = null;
    let parsedLng = null;
    if (lat !== undefined && lat !== null) {
      parsedLat = Number(lat);
      if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        errors.push('latitude must be a number between -90 and 90');
      }
    }
    if (lng !== undefined && lng !== null) {
      parsedLng = Number(lng);
      if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
        errors.push('longitude must be a number between -180 and 180');
      }
    }

    if (!type || !VALID_TYPES.includes(type)) {
      errors.push(`type must be one of: ${VALID_TYPES.join(', ')}`);
    }

    const parsedPrice = Number(price);
    if (price === undefined || price === null || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      errors.push('price must be a positive number');
    }

    // Optional: a missing or blank advance amount means no deposit is required.
    let parsedAdvanceAmount = 0;
    if (advance_amount !== undefined && advance_amount !== null && String(advance_amount).trim() !== '') {
      parsedAdvanceAmount = Number(advance_amount);
      if (!Number.isFinite(parsedAdvanceAmount) || parsedAdvanceAmount < 0) {
        errors.push('advance_amount must be a non-negative number');
      }
    }

    if (bedrooms !== undefined && bedrooms !== null) {
      const parsed = Number(bedrooms);
      if (!Number.isInteger(parsed) || parsed < 0) {
        errors.push('bedrooms must be a non-negative integer');
      }
    }

    if (bathrooms !== undefined && bathrooms !== null) {
      const parsed = Number(bathrooms);
      if (!Number.isFinite(parsed) || parsed < 0) {
        errors.push('bathrooms must be a non-negative number');
      }
    }

    if (bathroom_type !== undefined && bathroom_type !== null && !VALID_BATHROOM_TYPES.includes(bathroom_type)) {
      errors.push(`bathroom_type must be one of: ${VALID_BATHROOM_TYPES.join(', ')}`);
    }

    if (furnished !== undefined && furnished !== null && !VALID_FURNISHED.includes(furnished)) {
      errors.push(`furnished must be one of: ${VALID_FURNISHED.join(', ')}`);
    }

    if (amenities !== undefined) {
      if (!Array.isArray(amenities) || !amenities.every(a => Number.isInteger(a))) {
        errors.push('amenities must be an array of amenity IDs');
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: errors.join('; ') });
    }

    // Image validation runs before the transaction so a bad payload never
    // triggers a rollback (and therefore never triggers asset cleanup).
    if (images !== undefined && images !== null) {
      if (!isConfigured) {
        return res.status(503).json({ success: false, error: 'Image uploads are not configured on this server.' });
      }

      const { images: validated, errors: imageErrors } = await validateImagesForCreate(images, title.trim());

      if (imageErrors.length > 0) {
        return res.status(400).json({ success: false, error: imageErrors.join('; ') });
      }

      imageRows = validated;
    }

    connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.execute(
        `INSERT INTO properties (title, location, full_address, type, price, advance_amount, bedrooms, bathrooms, bathroom_type, furnished, description, lat, lng, available)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [title.trim(), location.trim(), (full_address ?? '').trim(), type, parsedPrice, parsedAdvanceAmount, bedrooms ?? null, bathrooms ?? null, bathroom_type ?? null, furnished ?? null, description ?? null, parsedLat, parsedLng]
      );

      const propertyId = result.insertId;

      if (amenities && Array.isArray(amenities) && amenities.length > 0) {
        const values = amenities.map(amenityId => [propertyId, amenityId]);
        await connection.query(
          'INSERT INTO property_amenities (property_id, amenity_id) VALUES ?',
          [values]
        );
      }

      const insertedImages = await insertImages(connection, propertyId, imageRows);

      await connection.commit();
      connection.release();
      connection = null;

      return res.status(201).json({
        success: true,
        data: { id: propertyId, images: insertedImages }
      });
    } catch (transactionError) {
      // Guarded: if beginTransaction itself failed there is nothing to roll
      // back, and a rollback error here would mask the real cause.
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Rollback failed:', rollbackError.message);
      }
      throw transactionError;
    }
  } catch (error) {
    console.error('Error creating property:', error);
    await cleanupUploadedAssets(imageRows.map(image => image.public_id));
    return res.status(500).json({ success: false, error: 'Internal server error' });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;