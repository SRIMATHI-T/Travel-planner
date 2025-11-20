// Razorpay Integration Test Script
// Add this to your browser console to test Razorpay integration

console.log('🔧 Razorpay Integration Diagnostic Tool');
console.log('======================================');

// Test 1: Check if Razorpay script is loaded
function checkRazorpayScript() {
  console.log('\n📦 Test 1: Checking Razorpay Script Loading...');
  
  if (typeof window.Razorpay !== 'undefined') {
    console.log('✅ Razorpay script is loaded successfully');
    return true;
  } else {
    console.log('❌ Razorpay script is NOT loaded');
    console.log('💡 Solution: Make sure this script tag is in your HTML:');
    console.log('<script src="https://checkout.razorpay.com/v1/checkout.js"></script>');
    return false;
  }
}

// Test 2: Check environment variables
function checkEnvironmentVariables() {
  console.log('\n🔧 Test 2: Checking Environment Variables...');
  
  const razorpayKeyId = import.meta.env?.VITE_RAZORPAY_KEY_ID;
  const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL;
  
  if (razorpayKeyId) {
    console.log('✅ VITE_RAZORPAY_KEY_ID found:', razorpayKeyId);
  } else {
    console.log('❌ VITE_RAZORPAY_KEY_ID not found');
    console.log('💡 Add to frontend/.env: VITE_RAZORPAY_KEY_ID=your_key_here');
  }
  
  if (apiBaseUrl) {
    console.log('✅ VITE_API_BASE_URL found:', apiBaseUrl);
  } else {
    console.log('⚠️ VITE_API_BASE_URL not found, using default: http://localhost:5000');
  }
}

// Test 3: Test backend connectivity
async function testBackendConnectivity() {
  console.log('\n🌐 Test 3: Testing Backend Connectivity...');
  
  const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000';
  
  try {
    const response = await fetch(`${apiBaseUrl}/api/payments/razorpay/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || 'test'}`
      },
      body: JSON.stringify({
        amountInPaise: 100,
        currency: 'INR',
        receipt: 'test_receipt'
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Backend payment endpoint is working');
      console.log('📄 Response:', data);
      
      if (data.mock) {
        console.log('🔄 Running in MOCK mode - no real charges will be made');
      } else {
        console.log('💳 Running in LIVE mode - real Razorpay integration');
      }
    } else {
      console.log('❌ Backend payment endpoint error:', response.status, data);
    }
  } catch (error) {
    console.log('❌ Cannot connect to backend:', error.message);
    console.log('💡 Make sure backend server is running on port 5000');
  }
}

// Test 4: Test Razorpay initialization
function testRazorpayInitialization() {
  console.log('\n💳 Test 4: Testing Razorpay Initialization...');
  
  if (!checkRazorpayScript()) {
    return;
  }
  
  try {
    const testOptions = {
      key: import.meta.env?.VITE_RAZORPAY_KEY_ID || 'rzp_test_mock',
      amount: 100,
      currency: 'INR',
      name: 'Travel Planner Test',
      description: 'Test Payment',
      order_id: 'order_test_123',
      handler: function(response) {
        console.log('✅ Test payment handler triggered:', response);
      },
      modal: {
        ondismiss: function() {
          console.log('ℹ️ Test payment modal dismissed');
        }
      }
    };
    
    const rzp = new window.Razorpay(testOptions);
    console.log('✅ Razorpay instance created successfully');
    console.log('💡 You can test opening payment modal with: rzp.open()');
    
    // Store for manual testing
    window.testRazorpay = rzp;
    
  } catch (error) {
    console.log('❌ Failed to create Razorpay instance:', error);
  }
}

// Test 5: Check localStorage for authentication
function checkAuthentication() {
  console.log('\n🔐 Test 5: Checking Authentication...');
  
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (token) {
    console.log('✅ Auth token found');
    try {
      const userData = JSON.parse(user);
      console.log('✅ User data found:', userData.name || 'Unknown');
    } catch (e) {
      console.log('⚠️ User data exists but invalid JSON');
    }
  } else {
    console.log('❌ No auth token found');
    console.log('💡 Please log in first to test payments');
  }
}

// Run all tests
async function runAllTests() {
  checkRazorpayScript();
  checkEnvironmentVariables();
  await testBackendConnectivity();
  testRazorpayInitialization();
  checkAuthentication();
  
  console.log('\n🎯 SUMMARY');
  console.log('==========');
  console.log('If all tests pass, Razorpay integration should work properly.');
  console.log('If any tests fail, follow the solutions provided above.');
  console.log('\n💡 Quick Test: Run window.testRazorpay.open() to test payment modal');
}

// Auto-run tests
runAllTests();