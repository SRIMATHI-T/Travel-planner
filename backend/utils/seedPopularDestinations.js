const Destination = require('../models/Destination');

const popularDestinations = [
  {
    placeId: 'backwaters_kerala',
    name: 'The Great Backwaters',
    address: 'Kerala, India',
    rating: 4.6,
    userRatingsTotal: 1200,
    isPopular: true,
    isFeatured: true,
    popularityScore: 92,
    photos: [{
      name: 'backwaters1',
      url: 'path_to_backwaters_image.jpg'
    }]
  },
  {
    placeId: 'city_palace_jaipur',
    name: 'The City Palace',
    address: 'Jaipur, Rajasthan, India',
    rating: 4.4,
    userRatingsTotal: 1500,
    isPopular: true,
    isFeatured: true,
    popularityScore: 88,
    photos: [{
      name: 'city_palace1',
      url: 'path_to_city_palace_image.jpg'
    }]
  },
  {
    placeId: 'nehru_kund',
    name: 'Nehru Kund',
    address: 'Manali, Himachal Pradesh, India',
    rating: 4.4,
    userRatingsTotal: 800,
    isPopular: true,
    isFeatured: false,
    popularityScore: 85,
    photos: [{
      name: 'nehru_kund1',
      url: 'path_to_nehru_kund_image.jpg'
    }]
  },
  {
    placeId: 'eiffel_tower',
    name: 'Eiffel Tower',
    address: 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France',
    rating: 4.7,
    userRatingsTotal: 2500,
    isPopular: true,
    isFeatured: true,
    popularityScore: 95,
    photos: [{
      name: 'eiffel1',
      url: 'path_to_eiffel_image.jpg'
    }]
  },
  {
    placeId: 'tokyo_tower',
    name: 'Tokyo Tower',
    address: '4 Chome-2-8 Shibakoen, Minato City, Tokyo 105-0011, Japan',
    rating: 4.5,
    userRatingsTotal: 1800,
    isPopular: true,
    isFeatured: true,
    popularityScore: 90,
    photos: [{
      name: 'tokyo1',
      url: 'path_to_tokyo_image.jpg'
    }]
  },
  {
    placeId: 'pandawa_beach',
    name: 'Pandawa Beach',
    address: 'Bali, Indonesia',
    rating: 4.6,
    userRatingsTotal: 1000,
    isPopular: true,
    isFeatured: false,
    popularityScore: 87,
    photos: [{
      name: 'pandawa1',
      url: 'path_to_pandawa_image.jpg'
    }]
  },
  {
    placeId: 'arabian_luxury',
    name: 'Arabian Luxury Temple',
    address: 'Abu Dhabi, UAE',
    rating: 4.9,
    userRatingsTotal: 2000,
    isPopular: true,
    isFeatured: true,
    popularityScore: 94,
    photos: [{
      name: 'arabian1',
      url: 'path_to_arabian_image.jpg'
    }]
  }
];

async function seedPopularDestinations() {
  try {
    for (const destination of popularDestinations) {
      await Destination.findOneAndUpdate(
        { placeId: destination.placeId },
        destination,
        { upsert: true, new: true }
      );
    }
    console.log('Popular destinations seeded successfully');
  } catch (error) {
    console.error('Error seeding popular destinations:', error);
  }
}

module.exports = { seedPopularDestinations };