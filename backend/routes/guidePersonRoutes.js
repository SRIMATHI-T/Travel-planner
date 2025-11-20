const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/guidePersonController');

// Create a guide person (could be restricted in future)
router.post('/', ctrl.create);

// List all guide persons
router.get('/', ctrl.list);

// Get a quote from a specific person, optionally filtered by topic
router.get('/:id/quote', ctrl.getQuote);

module.exports = router;
