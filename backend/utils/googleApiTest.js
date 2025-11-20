require('dotenv').config();
const axios = require('axios');

async function testGooglePlacesApi() {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    const testQuery = 'restaurants in London';
    
    try {
        console.log('=== Google Places API Test ===');
        console.log('API Key available:', !!apiKey);
        console.log('API Key preview:', apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}` : 'Not found');
        
        const response = await axios.get(`https://maps.googleapis.com/maps/api/place/textsearch/json`, {
            params: {
                query: testQuery,
                key: apiKey
            }
        });
        
        console.log('Response Status:', response.data.status);
        console.log('Results count:', response.data.results.length);
        console.log('First result:', response.data.results[0]?.name || 'No results');
        
    } catch (error) {
        console.error('Error testing Google Places API:');
        console.error('Status:', error.response?.status);
        console.error('Error Message:', error.response?.data?.error_message || error.message);
    }
}

testGooglePlacesApi();