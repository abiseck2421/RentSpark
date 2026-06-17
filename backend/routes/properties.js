const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/properties
router.get('/', async (req, res) => {
  try {
    const { type, maxPrice, available, limit } = req.query;
    
    // Base query
    let query = 'SELECT * FROM properties';
    const conditions = [];
    const params = [];

    // filters
    if (type) {
      conditions.push('type = ?');
      params.push(type);
    }

    if (maxPrice) {
      conditions.push('price <= ?');
      params.push(Number(maxPrice));
    }

    if (available !== undefined) {
      conditions.push('available = ?');
      params.push(available === 'true');
    }

    // append conditions to query if any exist
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // sort
    query += ' ORDER BY price ASC';

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return res.status(400).json({ error: 'Limit must be an integer between 1 and 50.' });
      }

      query += ' LIMIT ?';
      params.push(parsedLimit);
    }

    const [rows] = await pool.execute(query, params);
    
    // MySQL returns TINYINT for booleans normally (1 or 0). Ensure boolean response if needed
    const formattedRows = rows.map(row => ({
      ...row,
      available: Boolean(row.available)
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
    const [rows] = await pool.execute('SELECT * FROM properties WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const property = rows[0];
    property.available = Boolean(property.available);

    if (typeof property.images === 'string') {
      try { property.images = JSON.parse(property.images); } catch { property.images = []; }
    }
    if (typeof property.amenities === 'string') {
      try { property.amenities = JSON.parse(property.amenities); } catch { property.amenities = []; }
    }

    res.json(property);
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;