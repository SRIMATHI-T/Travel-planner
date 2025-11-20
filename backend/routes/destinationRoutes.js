const express = require('express');
const { 
  searchPlacesHandler, 
  getPlaceDetailsHandler, 
  getPhotoUrlHandler, 
  saveDestination, 
  listDestinations, 
  bulkImportDestinations,
  getPopularDestinations,
  updateDestinationPopularity
} = require('../controllers/destinationController');

const router = express.Router();

// Routes are now relative to /api/destinations
router.post('/', saveDestination);
router.get('/', listDestinations);
router.get('/popular', getPopularDestinations);
router.post('/bulk-import', bulkImportDestinations);
router.patch('/:placeId/popularity', updateDestinationPopularity);



module.exports = router;