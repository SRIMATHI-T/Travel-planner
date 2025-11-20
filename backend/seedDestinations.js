require('./config/db');
const { seedPopularDestinations } = require('./utils/seedPopularDestinations');

async function seedData() {
  try {
    await seedPopularDestinations();
    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedData();