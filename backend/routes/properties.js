const express = require('express');
const router = express.Router();
const pool = require('../db');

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
      params.push(available === 'true');
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' GROUP BY p.id ORDER BY p.price ASC';

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return res.status(400).json({ error: 'Limit must be an integer between 1 and 50.' });
      }

      query += ' LIMIT ?';
      params.push(parsedLimit);
    }

    const [rows] = await pool.execute(query, params);

    const formattedRows = rows.map(({ amenities_str, ...rest }) => ({
      ...rest,
      available: Boolean(rest.available),
      amenities: amenities_str ? amenities_str.split('||') : []
    }));

    res.json(formattedRows);
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ error: 'Internal server error while fetching properties.' });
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
      return res.status(404).json({ error: 'Property not found' });
    }

    const { amenities_str, ...property } = rows[0];
    property.available = Boolean(property.available);
    property.amenities = amenities_str ? amenities_str.split('||') : [];

    if (typeof property.images === 'string') {
      try { property.images = JSON.parse(property.images); } catch { property.images = []; }
    }

    res.json(property);
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/properties
router.post('/', async (req, res) => {
  try {
    const { title, location, type, price, bedrooms, bathrooms, bathroom_type, area, furnished, amenities, description } = req.body;

    if (!title || !location || !type || !price) {
      return res.status(400).json({ error: 'Missing required fields: title, location, type, price' });
    }

    const [result] = await pool.execute(
      `INSERT INTO properties (title, location, type, price, bedrooms, bathrooms, bathroom_type, area, furnished, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, location, type, price, bedrooms || null, bathrooms || null, bathroom_type || null, area || null, furnished || null, description || null]
    );

    const propertyId = result.insertId;

    if (amenities && Array.isArray(amenities) && amenities.length > 0) {
      const values = amenities.map(amenityId => [propertyId, amenityId]);
      await pool.query(
        'INSERT INTO property_amenities (property_id, amenity_id) VALUES ?',
        [values]
      );
    }

    res.status(201).json({ id: propertyId, message: 'Property created successfully' });
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;