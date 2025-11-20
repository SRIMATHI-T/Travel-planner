const bcrypt = require('bcryptjs');
const app = require('./app');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');

async function ensureDefaultAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@travelplanner.com';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  const existing = await Admin.findOne({ email });
  if (existing) {
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await Admin.create({ email, password: hashedPassword });
  console.log(`👤 Default admin created (${email})`);
}

async function startServer() {
  try {
    await connectDB();
    await ensureDefaultAdmin();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  
  // Show system status
  const hasGoogleKey = !!process.env.GOOGLE_PLACES_API_KEY;
  const hasRazorpayKey = !!process.env.RAZORPAY_KEY_ID;
  const useMockData = process.env.USE_MOCK_DATA === 'true';
  
  console.log('📊 System Status:');
  console.log(`   Google Places API: ${hasGoogleKey ? '✅ Connected' : '❌ Not configured'}`);
  console.log(`   Razorpay Payment: ${hasRazorpayKey ? '✅ Connected' : '⚠️ Mock mode'}`);
  console.log(`   Mock Data Mode: ${useMockData ? '🔄 Enabled' : '❌ Disabled'}`);
  console.log('');
});
  } catch (error) {
    console.error('❌ Server startup failed:', error);
    process.exit(1);
  }
}

startServer();