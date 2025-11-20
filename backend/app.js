const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = express();

app.use(express.json());
app.use(cors({ origin: true, credentials: true }));

app.get('/', (req, res) => res.json({ message: 'Server is working!' }));
app.get('/test', (req, res) => res.json({ 
    message: 'Test route working!',
    apiKey: process.env.GOOGLE_PLACES_API_KEY ? 'Present' : 'Missing',
    apiKeyPreview: process.env.GOOGLE_PLACES_API_KEY ? 
        `${process.env.GOOGLE_PLACES_API_KEY.substring(0, 8)}...` : 'N/A'
}));

// Place-specific routes first to ensure proper handling
app.use('/api/places', require('./routes/placesRoutes'));

// Then the rest of the routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/destinations', require('./routes/destinationRoutes'));
app.use('/api', require('./routes/paymentRoutes')); // Razorpay payment routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/guide-persons', require('./routes/guidePersonRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
// Only use mock data if explicitly enabled
if (process.env.USE_MOCK_DATA === 'true') {
    console.log('⚠️ Using mock data for Places API');
    app.use('/api/places', (req, res, next) => {
        console.log('Using mock data by configuration');
        next();
    });
}
app.use('/api/places', require('./routes/placesRoutes'));

module.exports = app;