const express = require('express');
const auth = require('../middleware/auth');
const { checkAvailability, createBooking, getUserBookings, getBookingById, cancelBooking, updateBooking, clearAvailabilityData, getAvailabilityState } = require('../controllers/bookingController');

const router = express.Router();

router.post('/availability/check', checkAvailability);
router.post('/', auth(), createBooking);
router.get('/', auth(), getUserBookings);
router.get('/:id', auth(), getBookingById);
router.patch('/:id/cancel', auth(), cancelBooking);
router.patch('/:id', auth(), updateBooking);

// Development/debugging routes (should be secured in production)
router.delete('/availability/clear', clearAvailabilityData);
router.get('/availability/state', getAvailabilityState);

module.exports = router;