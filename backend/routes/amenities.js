const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name FROM amenities ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching amenities:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;