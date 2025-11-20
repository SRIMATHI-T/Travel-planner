const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

async function testAPI() {
    console.log('Environment check:', {
        hasApiKey: !!process.env.GOOGLE_PLACES_API_KEY,
        keyPreview: process.env.GOOGLE_PLACES_API_KEY ? 
            `${process.env.GOOGLE_PLACES_API_KEY.substring(0, 8)}...` : 'Not found'
    });
  try {
    console.log('Testing API status...');
    console.log('Making request to: http://localhost:5000/api/places/status');
    const response = await axios.get('http://localhost:5000/api/places/status', {
      validateStatus: false
    });
    console.log('Response status:', response.status);
    console.log('Status Response:', JSON.stringify(response.data, null, 2));
    
    console.log('\nTesting search...');
    console.log('Making request to: http://localhost:5000/api/places/search?query=india');
    const searchResponse = await axios.get('http://localhost:5000/api/places/search?query=india', {
      validateStatus: false
    });
    console.log('Response status:', searchResponse.status);
    console.log('Search Response:', JSON.stringify(searchResponse.data, null, 2));
  } catch (error) {
    console.error('Network Error:', {
      message: error.message,
      code: error.code,
      response: error.response?.data
    });
  }
}

testAPI();
