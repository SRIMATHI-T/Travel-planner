function generateMockPlaces(query) {
  const baseQuery = query.toLowerCase();
  const destinationPlaces = {
    'tokyo': [
      { name: 'Tokyo Tower', type: 'tourist_attraction', image: 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg' },
      { name: 'Shibuya Crossing', type: 'point_of_interest', image: 'https://images.pexels.com/photos/2506924/pexels-photo-2506924.jpeg' },
    ],
    'london': [
      { name: 'Big Ben', type: 'tourist_attraction', image: 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg' },
    ],
    // Add more mock data as needed
  };
  return destinationPlaces[baseQuery] || [{ name: `Mock ${query}`, type: 'point_of_interest', image: 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg' }];
}

module.exports = { generateMockPlaces };