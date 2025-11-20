const express = require('express');
const router = express.Router();
const placesService = require('../services/placesService');
const axios = require('axios');

// API Status check
router.get('/status', async (req, res) => {
    try {
        if (!process.env.GOOGLE_PLACES_API_KEY) {
            throw new Error('Google Places API key is not configured');
        }

        // Test the API key with a simple search
        const testResponse = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
            params: {
                query: 'test',
                key: process.env.GOOGLE_PLACES_API_KEY
            }
        });

        if (testResponse.data.status === 'REQUEST_DENIED') {
            throw new Error(testResponse.data.error_message || 'API request was denied');
        }

        res.json({ 
            status: 'ok', 
            message: 'API is ready',
            apiStatus: testResponse.data.status
        });
    } catch (error) {
        console.error('API status check error:', error);
        res.status(500).json({ 
            status: 'error',
            message: error.message || 'API configuration error',
            errorType: error.response?.data?.status || 'UNKNOWN'
        });
    }
});

// Search for places
router.get('/search', async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ message: 'Search query is required' });
        }
        
        const places = await placesService.searchPlaces(query);
        
        // Always return an array, even if empty
        res.json(Array.isArray(places) ? places : []);
        
    } catch (error) {
        console.error('Search places error:', error);
        res.status(500).json({ 
            message: error.message || 'Failed to search places',
            error: true
        });
    }
});

// Get place details
router.get('/details/:placeId', async (req, res) => {
    try {
        const { placeId } = req.params;
        const details = await placesService.getPlaceDetails(placeId);
        res.json(details);
    } catch (error) {
        console.error('Get place details error:', error);
        res.status(500).json({ message: 'Failed to get place details' });
    }
});

// Get popular destinations
router.get('/destinations/popular', async (req, res) => {
    try {
        // Popular destinations for India and international travel
        const popularQueries = [
            'Goa India beach resorts',
            'Kerala backwaters India',
            'Rajasthan palaces India',
            'Himachal Pradesh mountains',
            'Paris France attractions',
            'Tokyo Japan culture',
            'Bali Indonesia beaches',
            'Dubai UAE luxury'
        ];

        const allDestinations = [];
        
        // Search for each popular destination
        for (const query of popularQueries) {
            try {
                const places = await placesService.searchPlaces(query);
                if (places && places.length > 0) {
                    // Take the first result from each search
                    allDestinations.push(places[0]);
                }
            } catch (error) {
                console.log(`Error searching for ${query}:`, error.message);
                // Continue with other queries even if one fails
            }
        }

        // If no places found from API, return curated list
        if (allDestinations.length === 0) {
            const curatedDestinations = [
                {
                    id: 'goa',
                    name: 'Goa, India',
                    address: 'Goa, India',
                    rating: 4.5,
                    photo: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400'
                },
                {
                    id: 'kerala',
                    name: 'Kerala, India', 
                    address: 'Kerala, India',
                    rating: 4.6,
                    photo: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400'
                },
                {
                    id: 'rajasthan',
                    name: 'Rajasthan, India',
                    address: 'Rajasthan, India', 
                    rating: 4.4,
                    photo: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=400'
                },
                {
                    id: 'himachal',
                    name: 'Himachal Pradesh, India',
                    address: 'Himachal Pradesh, India',
                    rating: 4.7,
                    photo: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400'
                },
                {
                    id: 'paris',
                    name: 'Paris, France',
                    address: 'Paris, France',
                    rating: 4.8,
                    photo: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=400'
                },
                {
                    id: 'tokyo',
                    name: 'Tokyo, Japan',
                    address: 'Tokyo, Japan',
                    rating: 4.7,
                    photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400'
                },
                {
                    id: 'bali',
                    name: 'Bali, Indonesia',
                    address: 'Bali, Indonesia',
                    rating: 4.8,
                    photo: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400'
                },
                {
                    id: 'dubai',
                    name: 'Dubai, UAE',
                    address: 'Dubai, UAE',
                    rating: 4.6,
                    photo: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400'
                }
            ];
            
            return res.json(curatedDestinations);
        }

        res.json(allDestinations);
    } catch (error) {
        console.error('Get popular destinations error:', error);
        res.status(500).json({ message: 'Failed to get popular destinations' });
    }
});

module.exports = router;