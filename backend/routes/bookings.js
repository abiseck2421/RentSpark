const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/bookings/:id
router.post('/:id', async (req, res) => {
  const propertyId = req.params.id;

  try {
    // 1. Check if property exists
    const [rows] = await pool.execute('SELECT available FROM properties WHERE id = ?', [propertyId]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    const isAvailable = Boolean(rows[0].available);

    // 2 & 3. Check if available = true
    if (!isAvailable) {
      return res.status(400).json({ success: false, error: 'Already booked' });
    }

    // 4. Atomic UPDATE to set available = false only if it is currently available
    // Setting available to false (0 for tinyint in mysql)
    const [updateResult] = await pool.execute(
      'UPDATE properties SET available = false WHERE id = ? AND available = true',
      [propertyId]
    );

    // If no rows were updated, a double booking race condition occurred
    if (updateResult.affectedRows === 0) {
      return res.status(400).json({ success: false, error: 'Already booked' });
    }

    // 5. Return success
    res.json({ success: true, data: { message: 'Property successfully booked', propertyId } });

  } catch (error) {
    console.error('Error during booking:', error);
    res.status(500).json({ success: false, error: 'Internal server error during booking process.' });
  }
});

module.exports = router;