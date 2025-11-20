require('dotenv').config();
const axios = require('axios');

async function testGooglePlacesApi() {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    console.log('\n=== Google Places API Test ===');
    console.log('API Key available:', !!apiKey);
    console.log('API Key preview:', apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}` : 'Not found');

    if (!apiKey) {
        console.error('Error: No API key found in .env file');
        console.log('Please make sure you have GOOGLE_PLACES_API_KEY in your .env file');
        return;
    }

    try {
        console.log('\nTesting Text Search API...');
        const searchResponse = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
            params: {
                query: 'tourist attractions in India',
                key: apiKey
            }
        });

        console.log('Response Status:', searchResponse.data.status);
        console.log('Error Message:', searchResponse.data.error_message || 'None');
        
        if (searchResponse.data.status === 'OK') {
            console.log('Number of results:', searchResponse.data.results.length);
            console.log('\nFirst result:');
            const firstPlace = searchResponse.data.results[0];
            console.log('- Name:', firstPlace.name);
            console.log('- Address:', firstPlace.formatted_address);
            console.log('- Rating:', firstPlace.rating);
            console.log('- Has Photos:', !!firstPlace.photos);
        } else {
            console.log('Full Response:', JSON.stringify(searchResponse.data, null, 2));
        }

        // If we got results, test the photo API
        if (searchResponse.data.results?.[0]?.photos?.[0]?.photo_reference) {
            console.log('\nTesting Photo API...');
            const photoRef = searchResponse.data.results[0].photos[0].photo_reference;
            const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photoRef}&key=${apiKey}`;
            const photoResponse = await axios.get(photoUrl);
            console.log('Photo API Status:', photoResponse.status === 200 ? 'OK' : 'Failed');
        }

    } catch (error) {
        console.error('\nAPI Test Failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
        
        // Additional troubleshooting tips
        console.log('\nTroubleshooting tips:');
        console.log('1. Verify your API key is correct');
        console.log('2. Make sure Places API is enabled in Google Cloud Console');
        console.log('3. Check if billing is enabled for your Google Cloud Project');
        console.log('4. Verify you have sufficient quota/credits available');
    }
}

// Run the test
testGooglePlacesApi();