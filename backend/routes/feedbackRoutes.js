const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getFeedbackByDestination,
  getUserFeedback,
  updateFeedback,
  deleteFeedback
} = require('../controllers/feedbackController');
const auth = require('../middleware/auth');

// Public routes
router.get('/destination/:destination', getFeedbackByDestination);

// Protected routes (require authentication)
router.post('/', auth(), createFeedback);
router.get('/my-feedback', auth(), getUserFeedback);
router.put('/:feedbackId', auth(), updateFeedback);
router.delete('/:feedbackId', auth(), deleteFeedback);

module.exports = router;
