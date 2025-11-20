import { useState } from 'react';
import { MapPin, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

interface LandingPageProps {
  navigate: (page: string, data?: any) => void;
}

export default function LandingPage({ navigate }: LandingPageProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'admin'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  // Form states
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({ firstName: '', lastName: '', phone: '', email: '', password: '', confirmPassword: '' });
  const [adminData, setAdminData] = useState({ email: '', password: '' });

  const handleStartExplore = () => {
    navigate('home');
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
  const response = await fetch(`${apiBaseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });

      const data = await response.json();

      if (data.needsVerification) {
        navigate('otp-verification', { email: loginData.email, isSignup: false });
      } else if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Show success alert with modern styling
        const alertDiv = document.createElement('div');
        alertDiv.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-success border border-green-600 animate-slide-in';
        alertDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-semibold">Login Successful!</span>
          </div>
          <p class="text-sm mt-1 opacity-90">Welcome back! Redirecting to your dashboard...</p>
        `;
        document.body.appendChild(alertDiv);
        
        // Auto-remove alert after 3 seconds
        setTimeout(() => {
          if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
          }
        }, 3000);
        
        // Navigate after a short delay to show the alert
        setTimeout(() => {
          navigate('travel-main');
        }, 1500);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    // Basic client-side validation
  const nameOk1 = /^[A-Za-z][A-Za-z\s'.-]{1,48}$/.test(signupData.firstName.trim());
    const lastNameOk = /^[A-Za-z][A-Za-z\s'.-]{0,48}$/.test(signupData.lastName.trim());
    const emailOk = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(signupData.email.trim());
    const pass = signupData.password;
    const passOk = pass.length >= 8 && /[A-Z]/.test(pass) && /[a-z]/.test(pass) && /[0-9]/.test(pass);
  if (!nameOk1) return setError('Enter a valid first name (letters/spaces, min 2 characters).');
  if (!emailOk) return setError('Enter a valid email address (e.g., name@example.com).');
  if (!lastNameOk) return setError('Enter a valid last name (letters/spaces).');
  if (!/^\d{10}$/.test(signupData.phone.trim())) return setError('Phone must be exactly 10 digits.');
  if (!passOk) return setError('Password must be 8+ chars with uppercase, lowercase, and a number.');
  if (signupData.confirmPassword !== signupData.password) return setError("Passwords don't match.");

    setLoading(true);
    setError('');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    
    try {
  const response = await fetch(`${apiBaseUrl}/api/auth/signup/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupData.firstName.trim(),
          lastName: signupData.lastName.trim(),
          email: signupData.email.trim(),
          phone: signupData.phone.trim(),
          password: signupData.password,
          confirmPassword: signupData.confirmPassword
        }),
        signal: controller.signal
      });

      let data: any = {};
      try { data = await response.json(); } catch {}

      if (response.ok) {
        navigate('otp-verification', { email: signupData.email.trim(), isSignup: true });
      } else {
        setError(data?.message || `Signup failed (${response.status})`);
      }
    } catch (err: any) {
      setError(err?.name === 'AbortError' ? 'Request timed out. Please try again.' : 'Network error. Please try again.');
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
  const response = await fetch(`${apiBaseUrl}/api/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Show admin login success alert
        const alertDiv = document.createElement('div');
        alertDiv.className = 'fixed top-4 right-4 z-50 bg-blue-500 text-white px-6 py-4 rounded-lg shadow-info border border-blue-600 animate-slide-in';
        alertDiv.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clip-rule="evenodd"></path>
            </svg>
            <span class="font-semibold">Admin Login Successful!</span>
          </div>
          <p class="text-sm mt-1 opacity-90">Welcome, Administrator! Accessing admin dashboard...</p>
        `;
        document.body.appendChild(alertDiv);
        
        // Auto-remove alert after 3 seconds
        setTimeout(() => {
          if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
          }
        }, 3000);
        
        // Navigate after a short delay to show the alert
        setTimeout(() => {
          navigate('admin-dashboard');
        }, 1500);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-transparent to-red-600/5 pointer-events-none"></div>
      
      {/* Header */}
      <div className="text-center py-10 relative z-10">
        <div className="flex items-center justify-center mb-4">
          <div className="relative">
            <MapPin className="h-8 w-8 text-red-600 mr-3 drop-shadow-sm" />
            <div className="absolute -inset-1 bg-red-600/20 rounded-full blur-sm -z-10"></div>
          </div>
          <h1 className="text-3xl font-bold text-black-600">
  Travel Planner
</h1>

        </div>
        <p className="text-lg text-gray-600 font-light">✈️ Your journey begins here 🌍</p>
        <div className="mt-3 w-16 h-0.5 bg-gradient-to-r from-red-500 to-red-600 mx-auto rounded-full"></div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4">
        {/* Start Explore Button */}
        <div className="text-center mb-12">
          <button
            onClick={handleStartExplore}
            className="group relative bg-gradient-to-r from-red-600 to-red-700 text-white px-10 py-3 rounded-full text-lg font-bold hover:from-red-700 hover:to-red-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <span className="relative z-10">🌍 Start Explore</span>
            <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 rounded-full blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
          </button>
          <p className="mt-3 text-gray-500 text-sm">✨ Discover amazing destinations without login</p>
        </div>

        {/* Auth Section: Two-column layout */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl max-w-5xl mx-auto p-0 overflow-hidden border border-white/20 relative">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Auth content */}
            <div className="p-10">
              {/* Tab Navigation */}
              <div className="flex mb-10 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-1.5 shadow-inner">
                <button
                  onClick={() => setActiveTab('login')}
                  className={`flex-1 py-3 px-5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    activeTab === 'login'
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                  }`}
                >
                  🔐 Login
                </button>
                <button
                  onClick={() => setActiveTab('signup')}
                  className={`flex-1 py-3 px-5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    activeTab === 'signup'
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                  }`}
                >
                  ✨ Signup
                </button>
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`flex-1 py-3 px-5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    activeTab === 'admin'
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                  }`}
                >
                  👑 Admin
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium shadow-sm">
                  <div className="flex items-center">
                    <span className="text-red-500 mr-2">⚠️</span>
                    {error}
                  </div>
                </div>
              )}

              {/* Login Form */}
              {activeTab === 'login' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📧 Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type="email"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">🔐 Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    disabled={loading || !loginData.email || !loginData.password}
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 rounded-xl font-bold text-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    {loading ? '🔄 Logging in...' : '🚀 Login'}
                  </button>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => navigate('forgot-password')}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>
              )}

              {/* Signup Form */}
              {activeTab === 'signup' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">👤 First Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                        <input
                          type="text"
                          value={signupData.firstName}
                          onChange={(e) => setSignupData({ ...signupData, firstName: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                          placeholder="First name"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">👤 Last Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                        <input
                          type="text"
                          value={signupData.lastName}
                          onChange={(e) => setSignupData({ ...signupData, lastName: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                          placeholder="Last name"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📧 Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type="email"
                        value={signupData.email}
                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📱 Phone Number</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type="tel"
                        value={signupData.phone}
                        onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="10-digit phone number"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">🔒 Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={signupData.password}
                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                        className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Create a strong password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">🔐 Confirm Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-4 h-5 w-5 text-red-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={signupData.confirmPassword}
                        onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Confirm your password"
                      />
                    </div>
                  </div>
                 
                  <button
                    onClick={handleSignup}
                    disabled={
                      loading ||
                      !signupData.firstName ||
                      !signupData.phone ||
                      !signupData.email ||
                      !signupData.password ||
                      !signupData.confirmPassword
                    }
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-4 rounded-xl font-bold text-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    {loading ? '🔄 Creating Account...' : '✨ Create Account'}
                  </button>
                </div>
              )}

              {/* Admin Form */}
              {activeTab === 'admin' && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-2 border-blue-200 shadow-sm">
                      👑 Admin Access Portal
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📧 Admin Email</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-4 h-5 w-5 text-blue-400 group-focus-within:text-blue-600 transition-colors" />
                      <input
                        type="email"
                        value={adminData.email}
                        onChange={(e) => setAdminData({ ...adminData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="admin@travelplanner.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">🔐 Admin Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-4 h-5 w-5 text-blue-400 group-focus-within:text-blue-600 transition-colors" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={adminData.password}
                        onChange={(e) => setAdminData({ ...adminData, password: e.target.value })}
                        className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 bg-gradient-to-r from-gray-50 to-white hover:shadow-md"
                        placeholder="Enter admin password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleAdminLogin}
                    disabled={loading || !adminData.email || !adminData.password}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    {loading ? '🔄 Logging in...' : '👑 Admin Login'}
                  </button>
                </div>
              )}
            </div>

            {/* Right: Image */}
            <div className="hidden md:block relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-transparent to-blue-500/10"></div>
              <img
                src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
                alt="Travel Adventure"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
              <div className="absolute bottom-8 left-8 right-8">
                <div className="text-white">
                  <h3 className="text-2xl font-bold mb-2 drop-shadow-lg">🌟 Adventure Awaits</h3>
                  <p className="text-sm opacity-90 drop-shadow-md">Discover amazing destinations across the globe</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Admin Credentials (only show for admin tab) */}
        {activeTab === 'admin' && (
          <div className="text-center mt-16 pb-12 relative z-10">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 max-w-sm mx-auto border border-gray-200">
              <div className="flex items-center justify-center mb-2">
                <span className="text-blue-600 mr-2">🔑</span>
                <p className="text-gray-700 font-semibold text-sm">Default Admin Credentials</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 border">
                <p className="text-gray-800 font-mono text-sm">
                  admin@travelplanner.com
                </p>
                <p className="text-gray-600 font-mono text-xs mt-1">
                  admin123
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Forgot-password modal removed: now handled by dedicated ForgotPasswordPage */}
    </div>
  );
}
