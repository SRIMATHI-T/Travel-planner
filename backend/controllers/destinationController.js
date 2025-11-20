const Destination = require('../models/Destination');

async function searchPlacesHandler(req, res) {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ error: 'Query parameter is required' });

    const mockPlaces = generateMockPlaces(query);
    return res.json({ places: mockPlaces, note: 'Using mock data - Google Places API removed' });
  } catch (error) {
    console.error('Places search error:', error);
    res.status(500).json({ error: 'Failed to search places' });
  }
}

async function getPlaceDetailsHandler(req, res) {
  try {
    const { placeId } = req.params;
    const mockPlaceDetails = {
      id: placeId,
      displayName: { text: 'Sample Place Details' },
      formattedAddress: '123 Sample Street, Sample City, Sample Country',
      location: { latitude: 40.7128, longitude: -74.0060 },
      rating: 4.5,
      userRatingsTotal: 150,
      businessStatus: 'OPERATIONAL',
      websiteUri: 'https://example.com',
      internationalPhoneNumber: '+1 234-567-8900',
      types: ['tourist_attraction', 'point_of_interest'],
      photos: [{ name: 'sample-photo-1', widthPx: 400, heightPx: 300 }],
      note: 'Using mock data - Google Places API removed'
    };
    return res.json(mockPlaceDetails);
  } catch (error) {
    console.error('Place details error:', error);
    res.status(500).json({ error: 'Failed to get place details' });
  }
}

async function getPhotoUrlHandler(req, res) {
  try {
    // Always return placeholder image since Google Places API is removed
    return res.redirect('https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=400');
  } catch (error) {
    console.error('Photo URL error:', error);
    res.status(500).json({ error: 'Failed to get photo URL' });
  }
}

async function saveDestination(req, res) {
  try {
    const { placeId, name, address, isPopular, isFeatured, popularityScore } = req.body || {};
    if (!placeId) return res.status(400).json({ message: 'placeId is required' });
    
    // Create mock destination data since Google Places API is removed
    const doc = {
      id: placeId,
      name: name || 'Unknown destination',
      address: address || 'Unknown Address',
      rating: 4.5,
      userRatingsTotal: 100,
      isPopular: isPopular || false,
      isFeatured: isFeatured || false,
      popularityScore: popularityScore || 0,
      note: 'Mock destination data - Google Places API removed'
    };
    
    const saved = await Destination.findOneAndUpdate({ placeId: doc.id }, doc, { new: true, upsert: true, setDefaultsOnInsert: true });
    res.json({ message: 'Destination saved', destination: saved });
  } catch (err) {
    console.error('Save destination failed:', err.message);
    res.status(500).json({ message: 'Save destination failed', error: err.message });
  }
}

async function listDestinations(req, res) {
  const docs = await Destination.find().sort({ createdAt: -1 });
  res.json(docs);
}

async function bulkImportDestinations(req, res) {
  try {
    // Return error since Google Places API functionality is removed
    res.status(501).json({ message: 'Bulk import functionality disabled - Google Places API removed' });
  } catch (err) {
    console.error('Bulk import failed:', err);
    res.status(500).json({ message: 'Bulk import failed', error: err.message });
  }
}

// Cache to store last shown destinations with timestamps
const recentlyShownDestinations = new Map(); // _id -> timestamp
const EXCLUDE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

async function getPopularDestinations(req, res) {
  try {
    const { limit = 10, random = true } = req.query;
    
    // Build query for popular and featured destinations
    const baseQuery = {
      $or: [
        { isPopular: true },
        { isFeatured: true },
        { popularityScore: { $gt: 0 } }
      ]
    };

    // Remove expired entries from the cache
    const now = Date.now();
    for (const [id, ts] of recentlyShownDestinations.entries()) {
      if (now - ts > EXCLUDE_DURATION_MS) {
        recentlyShownDestinations.delete(id);
      }
    }

    // Exclude recently shown destinations
    const excludeIds = Array.from(recentlyShownDestinations.keys());
    const query = {
      ...baseQuery,
      ...(excludeIds.length > 0 ? { _id: { $nin: excludeIds } } : {})
    };

    let destinations;
    const parsedLimit = parseInt(limit);
    if (random) {
      destinations = await Destination.aggregate([
        { $match: query },
        { $sample: { size: parsedLimit } }
      ]);
    } else {
      destinations = await Destination.find(query)
        .sort({ popularityScore: -1, rating: -1 })
        .limit(parsedLimit);
    }

    // If not enough, fill with previously shown (but not expired)
    if (destinations.length < parsedLimit && excludeIds.length > 0) {
      const needed = parsedLimit - destinations.length;
      let fallback;
      if (random) {
        fallback = await Destination.aggregate([
          { $match: baseQuery },
          { $match: { _id: { $in: excludeIds } } },
          { $sample: { size: needed } }
        ]);
      } else {
        fallback = await Destination.find({ ...baseQuery, _id: { $in: excludeIds } })
          .sort({ popularityScore: -1, rating: -1 })
          .limit(needed);
      }
      destinations = [...destinations, ...fallback];
    }

    // Mark all returned destinations as recently shown
    destinations.forEach(dest => recentlyShownDestinations.set(String(dest._id), now));

    res.json({
      destinations,
      count: destinations.length,
      isRandom: random,
      excludeDurationMinutes: EXCLUDE_DURATION_MS / 60000
    });
  } catch (err) {
    console.error('Get popular destinations failed:', err);
    res.status(500).json({ message: 'Failed to get popular destinations', error: err.message });
  }
}

async function updateDestinationPopularity(req, res) {
  try {
    const { placeId } = req.params;
    const { isPopular, isFeatured, popularityScore } = req.body;

    const destination = await Destination.findOneAndUpdate(
      { placeId },
      { 
        $set: { 
          isPopular: isPopular !== undefined ? isPopular : undefined,
          isFeatured: isFeatured !== undefined ? isFeatured : undefined,
          popularityScore: popularityScore !== undefined ? popularityScore : undefined
        } 
      },
      { new: true }
    );

    if (!destination) {
      return res.status(404).json({ message: 'Destination not found' });
    }

    res.json({ 
      message: 'Destination popularity updated',
      destination 
    });
  } catch (err) {
    console.error('Update destination popularity failed:', err);
    res.status(500).json({ message: 'Failed to update destination popularity', error: err.message });
  }
}

module.exports = { 
  searchPlacesHandler, 
  getPlaceDetailsHandler, 
  getPhotoUrlHandler, 
  saveDestination, 
  listDestinations, 
  bulkImportDestinations,
  getPopularDestinations,
  updateDestinationPopularity
};