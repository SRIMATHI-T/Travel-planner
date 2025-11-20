const axios = require('axios');

const useMockData = process.env.USE_MOCK_DATA === 'true';
const mockPlaces = useMockData ? require('../utils/mockPlaces') : null;

class PlacesService {
    async searchPlaces(query) {
        try {
            // If mock data is explicitly enabled, use it
            if (useMockData && mockPlaces) {
                console.log('Using mock data for places search');
                return mockPlaces.generateMockPlaces(query);
            }
            
            if (!process.env.GOOGLE_PLACES_API_KEY) {
                throw new Error('Google Places API key is not configured');
            }

            // Simple logging for search
            console.log(`Searching places: "${query}"`);

            const response = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
                params: {
                    query: query,
                    key: process.env.GOOGLE_PLACES_API_KEY,
                    type: 'tourist_attraction'
                }
            });

            // Check for API-specific error responses
            if (response.data.status === 'REQUEST_DENIED') {
                console.error('Request denied:', response.data.error_message);
                throw new Error(response.data.error_message || 'API request was denied');
            }

            if (response.data.status === 'INVALID_REQUEST') {
                console.error('Invalid request:', response.data);
                throw new Error('Invalid request to Google Places API');
            }

            if (response.data.status === 'ZERO_RESULTS') {
                console.log(`❌ No results found for: "${query}"`);
                return [];
            }

            if (response.data.status === 'OK' && Array.isArray(response.data.results)) {
                const places = response.data.results.map(place => ({
                    id: place.place_id,
                    name: place.name,
                    address: place.formatted_address,
                    rating: place.rating,
                    userRatingsTotal: place.user_ratings_total,
                    photo: place.photos?.[0]?.photo_reference 
                        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${process.env.GOOGLE_PLACES_API_KEY}`
                        : null,
                    location: place.geometry.location
                }));

                console.log(`✅ Found ${places.length} places for: "${query}"`);
                return places;
            }

            console.error('Unexpected API response:', response.data);
            throw new Error(`Unexpected API response status: ${response.data.status}`);
        } catch (error) {
            console.error('Error searching places:', error);
            if (error.response?.data?.error_message) {
                throw new Error(error.response.data.error_message);
            }
            throw new Error(error.message || 'Failed to search places');
        }
    }

    async getPlaceDetails(placeId) {
        try {
            const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', {
                params: {
                    place_id: placeId,
                    key: process.env.GOOGLE_PLACES_API_KEY,
                    fields: 'name,rating,formatted_address,formatted_phone_number,opening_hours,website,reviews,photos'
                }
            });

            if (response.data.status === 'OK') {
                const place = response.data.result;
                return {
                    name: place.name,
                    address: place.formatted_address,
                    phoneNumber: place.formatted_phone_number,
                    rating: place.rating,
                    website: place.website,
                    openingHours: place.opening_hours?.weekday_text || [],
                    reviews: place.reviews || [],
                    photos: place.photos?.map(photo => 
                        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${process.env.GOOGLE_PLACES_API_KEY}`
                    ) || []
                };
            }
            throw new Error('Place not found');
        } catch (error) {
            console.error('Error getting place details:', error.message);
            throw new Error('Failed to get place details');
        }
    }
}

module.exports = new PlacesService();