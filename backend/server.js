require('dotenv').config();
const express = require('express');
const cors = require('cors');

const propertiesRoutes = require('./routes/properties');
const bookingsRoutes = require('./routes/bookings');
const amenitiesRoutes = require('./routes/amenities');

const app = express();

// Middleware
const allowedOrigins = ['http://localhost:5173', process.env.VITE_API_BASE_URL].filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : '*' }));
app.use(express.json());

// Routes
app.use('/api/properties', propertiesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/amenities', amenitiesRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});