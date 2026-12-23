const express = require('express');
const router = express.Router();
const pool = require('../db');
const { getCoversForProperties } = require('../lib/propertyImages');

// The properties table stores the type as a short string. Only these values are
// produced by the listing flow (see VALID_TYPES in routes/properties.js).
const SUPPORTED_TYPES = ['Apartment', 'House', 'Room', 'PG'];

// Pending bookings already hold the dates, otherwise two unpaid bookings could
// reserve the same range until one is confirmed. Both are treated as blocking.
const BLOCKING_STATUSES = ['Pending', 'Confirmed'];

// MySQL DATE columns have no time component, so dates are handled as plain
// YYYY-MM-DD strings. This keeps comparisons timezone-independent.
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const OPEN_ENDED_DATE = '9999-12-31';

function parsePropertyId(body, params) {
  const raw = body.property_id !== undefined ? body.property_id : params.id;

  if (raw === undefined || raw === null || raw === '') {
    return { error: 'property_id is required' };
  }

  const propertyId = Number(raw);

  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return { error: 'property_id must be a positive integer' };
  }

  // The legacy route carries the id in the URL. If a caller sends both forms,
  // they must agree rather than one silently winning.
  if (body.property_id !== undefined && params.id !== undefined) {
    if (Number(params.id) !== propertyId) {
      return { error: 'property_id in the request body does not match the id in the URL' };
    }
  }

  return { propertyId };
}

/**
 * Returns the canonical YYYY-MM-DD string, or null when the value is not a
 * real calendar date. Both format and calendar validity are checked: a regex
 * alone would accept 2026-02-31.
 */
function parseDateOnly(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!DATE_PATTERN.test(trimmed)) return null;

  const [year, month, day] = trimmed.split('-').map(Number);

  // MySQL DATE supports 1000-01-01 through 9999-12-31.
  if (year < 1000) return null;

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return trimmed;
}

function parseOptionalDate(value) {
  if (value === undefined || value === null || value === '') {
    return { value: null };
  }

  const parsed = parseDateOnly(value);

  if (!parsed) {
    return { error: 'move_out_date must be a valid date in YYYY-MM-DD format' };
  }

  return { value: parsed };
}

async function rollbackQuietly(connection) {
  try {
    await connection.rollback();
  } catch (rollbackError) {
    console.error('Booking rollback failed:', rollbackError.message);
  }
}

// GET /api/bookings/my-bookings?user_id=:userId
router.get('/my-bookings', async (req, res) => {
  const rawUserId = req.query.user_id;

  if (rawUserId === undefined || rawUserId === null || rawUserId === '' || Array.isArray(rawUserId)) {
    return res.status(400).json({ success: false, error: 'user_id must be a valid positive integer' });
  }

  const userId = Number(rawUserId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ success: false, error: 'user_id must be a valid positive integer' });
  }

  try {
    const [userRows] = await pool.execute(
      'SELECT id FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const [rows] = await pool.execute(
      `SELECT
         b.id,
         b.property_id,
         DATE_FORMAT(b.move_in_date, '%Y-%m-%d') AS move_in_date,
         DATE_FORMAT(b.move_out_date, '%Y-%m-%d') AS move_out_date,
         b.monthly_rent,
         b.advance_amount,
         b.status,
         b.cancellation_reason,
         b.cancelled_by,
         b.created_at,
         b.updated_at,
         p.title AS property_title,
         p.location AS property_location,
         p.type AS property_type,
         p.price AS property_monthly_rent
       FROM bookings b
       INNER JOIN properties p ON p.id = b.property_id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC, b.id DESC`,
      [userId]
    );

    const propertyIds = [...new Set(rows.map((row) => row.property_id))];
    const covers = await getCoversForProperties(propertyIds);

    const data = rows.map((row) => ({
      id: row.id,
      move_in_date: row.move_in_date,
      move_out_date: row.move_out_date,
      monthly_rent: row.monthly_rent,
      advance_amount: row.advance_amount,
      status: row.status,
      cancellation_reason: row.cancellation_reason,
      cancelled_by: row.cancelled_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
      property: {
        id: row.property_id,
        title: row.property_title,
        location: row.property_location,
        type: row.property_type,
        monthly_rent: row.property_monthly_rent,
        image: covers.get(row.property_id) ?? null
      }
    }));

    return res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error while fetching bookings.'
    });
  }
});

// POST /api/bookings and POST /api/bookings/:id
//
// The id may be supplied either in the JSON body as property_id (preferred) or
// in the URL for backward compatibility. The URL form is retained so existing
// callers are not broken, but the body form is the documented contract.
router.post('/:id?', async (req, res) => {
  const body = req.body ?? {};

  const idResult = parsePropertyId(body, req.params);
  if (idResult.error) {
    return res.status(400).json({ success: false, error: idResult.error });
  }
  const { propertyId } = idResult;

  const rawUserId = body.user_id;
  if (rawUserId === undefined || rawUserId === null || rawUserId === '') {
    return res.status(400).json({ success: false, error: 'user_id is required' });
  }

  const userId = Number(rawUserId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ success: false, error: 'user_id must be a positive integer' });
  }

  const moveInDate = parseDateOnly(body.move_in_date);
  if (!moveInDate) {
    return res.status(400).json({
      success: false,
      error: 'move_in_date is required and must be a valid date in YYYY-MM-DD format'
    });
  }

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  if (moveInDate < todayStr) {
    return res.status(400).json({
      success: false,
      error: 'Move-in date cannot be in the past'
    });
  }

  const moveOutResult = parseOptionalDate(body.move_out_date);
  if (moveOutResult.error) {
    return res.status(400).json({ success: false, error: moveOutResult.error });
  }
  const moveOutDate = moveOutResult.value;

  if (moveOutDate !== null && moveOutDate <= moveInDate) {
    return res.status(400).json({
      success: false,
      error: 'move_out_date must be after move_in_date'
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [userRows] = await connection.execute(
      'SELECT id FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (userRows.length === 0) {
      await rollbackQuietly(connection);
      return res.status(400).json({ success: false, error: 'Invalid user ID' });
    }

    // Locking the property row serialises every booking attempt for this
    // property. Without it, two concurrent requests could both pass the overlap
    // check before either insert is committed and double-book the same range.
    const [propertyRows] = await connection.execute(
      `SELECT id, type, price, advance_amount, available
       FROM properties
       WHERE id = ?
       FOR UPDATE`,
      [propertyId]
    );

    if (propertyRows.length === 0) {
      await rollbackQuietly(connection);
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    const property = propertyRows[0];

    if (!Boolean(property.available)) {
      await rollbackQuietly(connection);
      return res.status(409).json({
        success: false,
        error: 'Property is not currently available for booking'
      });
    }

    if (!SUPPORTED_TYPES.includes(property.type)) {
      await rollbackQuietly(connection);
      return res.status(400).json({
        success: false,
        error: 'Property type is not supported for bookings'
      });
    }

    // move_out_date is optional for every property type, including Room. A NULL
    // value means the rental is open-ended and is stored as NULL.

    // At least one full calendar day must pass between bookings. Both sides of
    // the comparison are inclusive, so a new range may neither start on an
    // existing move-out date nor end on an existing move-in date. Without the
    // inclusive check on `move_in_date` below, a range such as 14-16 would be
    // accepted even though 16 is the start of an existing booking.
    //
    // NULL move_out_date means the rental is ongoing, so it is treated as open
    // ended (9999-12-31) on either side.
    const [conflicts] = await connection.execute(
      `SELECT id
       FROM bookings
       WHERE property_id = ?
         AND status IN (?, ?)
         AND move_in_date <= COALESCE(?, '${OPEN_ENDED_DATE}')
         AND COALESCE(move_out_date, '${OPEN_ENDED_DATE}') >= ?
       LIMIT 1`,
      [propertyId, ...BLOCKING_STATUSES, moveOutDate, moveInDate]
    );

    if (conflicts.length > 0) {
      await rollbackQuietly(connection);
      return res.status(409).json({
        success: false,
        error: 'The property is already booked for the requested dates'
      });
    }

    // monthly_rent and advance_amount are snapshots taken from the property at
    // booking time, so later edits to the listing cannot rewrite past bookings.
    const [result] = await connection.execute(
      `INSERT INTO bookings
         (property_id, user_id, move_in_date, move_out_date, monthly_rent, advance_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [propertyId, userId, moveInDate, moveOutDate, property.price, property.advance_amount]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      data: {
        id: result.insertId,
        property_id: propertyId,
        property_type: property.type,
        user_id: userId,
        move_in_date: moveInDate,
        move_out_date: moveOutDate,
        monthly_rent: property.price,
        advance_amount: property.advance_amount,
        status: 'Pending',
        message: 'Booking created successfully.'
      }
    });
  } catch (error) {
    if (connection) {
      await rollbackQuietly(connection);
    }

    console.error('Error creating booking:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during booking process.'
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;
