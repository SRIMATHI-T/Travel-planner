import { useState, useEffect } from 'react';
import { MapPin, Star, Calendar, LogOut, User, Compass, Camera, Heart, BookOpen, X, Mail, Phone, Search, Loader2, Lock, ArrowLeft } from 'lucide-react';
import { UserNotificationBell } from './UserNotificationBell';

interface TravelMainPageProps {
  user: any;
  onLogout: () => void;
  onBookDestination?: (slug: string) => void;
  onOpenBookings?: () => void;
  onOpenGuides?: () => void;
  onOpenDestinations?: () => void;
  onOpenSavedGuides?: () => void;
}

export default function TravelMainPage({ user, onLogout, onBookDestination, onOpenBookings, onOpenGuides, onOpenDestinations, onOpenSavedGuides }: TravelMainPageProps) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
  const emailRegex = /^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  // Profile modal state
  const [showProfile, setShowProfile] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profile, setProfile] = useState<{ name?: string; email?: string; phone?: string } | null>(null);
  const [changePasswordData, setChangePasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);
  const [changePasswordMessage, setChangePasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangePasswordView, setIsChangePasswordView] = useState(false);
  const [showProfileForgot, setShowProfileForgot] = useState(false);
  const [profileForgotStage, setProfileForgotStage] = useState<'request' | 'reset'>('request');
  const [profileForgotData, setProfileForgotData] = useState({ email: '', code: '', newPassword: '', confirmPassword: '' });
  const [profileForgotStatus, setProfileForgotStatus] = useState('');
  const [profileForgotError, setProfileForgotError] = useState('');
  const [profileForgotLoading, setProfileForgotLoading] = useState(false);
  
  // Popular destinations state
  const [popularDestinations, setPopularDestinations] = useState<any[]>([]);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [destinationsError, setDestinationsError] = useState('');
  
  // Search sheet state
  const [showSearchSheet, setShowSearchSheet] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  // User bookings for notifications
  const [userBookings, setUserBookings] = useState<any[]>([]);

  // Fetch popular destinations from Google Places API
  useEffect(() => {
    const fetchPopularDestinations = async () => {
      try {
        setDestinationsLoading(true);
        setDestinationsError('');
        
        // First try to fetch from backend
        const response = await fetch(`${apiBaseUrl}/api/places/destinations/popular`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        
        const fetchedDestinations = await response.json();
        
        // Ensure we have an array
        const destinationsArray = Array.isArray(fetchedDestinations) ? fetchedDestinations : [];
        
        if (destinationsArray.length === 0) {
          throw new Error('No destinations received from server');
        }
        
        // Add pricing and enhance data
        const enhancedDestinations = destinationsArray.map((dest: any, index: number) => ({
          ...dest,
          slug: dest.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || `destination-${index}`,
          price: generatePrice(dest.name || 'Default'),
          rating: dest.rating || Math.round((4.5 + Math.random() * 0.5) * 10) / 10,
          description: generateDescription(dest.name || 'Amazing destination'),
          image: dest.photo || `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=300&fit=crop`
        }));
        
        setPopularDestinations(enhancedDestinations.slice(0, 8)); // Show top 8
        setDestinationsError(''); // Clear any previous errors
        
      } catch (error: any) {
        console.error('Error fetching destinations:', error);
        
        // Set a user-friendly error message
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          setDestinationsError('Unable to connect to server. Using cached destinations.');
        } else {
          setDestinationsError(error.message || 'Failed to load real-time destinations. Using cached data.');
        }
        
        // Fallback to static destinations if API fails
        setPopularDestinations(staticDestinations);
      } finally {
        setDestinationsLoading(false);
      }
    };

    // Add a small delay to let the component mount properly
    const timeoutId = setTimeout(fetchPopularDestinations, 100);
    
    return () => clearTimeout(timeoutId);
  }, []);

  // Fetch user bookings for notifications
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`${apiBaseUrl}/api/bookings`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) return;

        const data = await response.json().catch(() => ({}));
        const bookingsArray = Array.isArray((data as any).bookings) ? (data as any).bookings : [];
        setUserBookings(bookingsArray);
      } catch (error) {
        // Non-blocking: notifications are optional
        console.error('Failed to load bookings for notifications', error);
      }
    };

    fetchBookings();
  }, [apiBaseUrl]);

  // Search for places function
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setSearchLoading(true);
    setSearchError('');
    setShowSearchSheet(true);
    
    try {
      const response = await fetch(`${apiBaseUrl}/api/places/search?query=${encodeURIComponent(searchQuery)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Search failed: ${response.status} ${response.statusText}`);
      }
      
      const results = await response.json();
      const resultsArray = Array.isArray(results) ? results : [];
      
      // Enhance results with booking integration
      const enhancedResults = resultsArray.map((place: any, index: number) => ({
        ...place,
        slug: place.name?.toLowerCase().replace(/[^a-z0-9]/g, '-') || `place-${index}`,
        price: generatePrice(place.name || 'Default'),
        description: place.address || 'Amazing destination to explore',
        image: place.photo || `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=300&fit=crop`
      }));
      
      setSearchResults(enhancedResults);
      
      if (enhancedResults.length === 0) {
        setSearchError('No places found for your search. Try a different query.');
      }
      
    } catch (error: any) {
      console.error('Search error:', error);
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to search places. Please try again.';
      if (error.message.includes('500')) {
        errorMessage = 'Server is having issues. Please try again in a moment.';
      } else if (error.message.includes('404')) {
        errorMessage = 'Search service is unavailable. Please try again later.';
      } else if (error.message.includes('fetch')) {
        errorMessage = 'Unable to connect to server. Please check your connection.';
      }
      
      setSearchError(errorMessage);
      setSearchResults([]);
      
      // Auto-retry after 2 seconds for network errors
      if (error.message.includes('fetch') || error.message.includes('500')) {
        setTimeout(() => {
          if (searchQuery.trim()) {
            console.log('Auto-retrying search...');
            handleSearch();
          }
        }, 2000);
      }
    } finally {
      setSearchLoading(false);
    }
  };

  // Handle search input key press
  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Generate realistic pricing based on destination
  const generatePrice = (destination: string) => {
    const min = 10000; // minimum price (inclusive)
    const max = 15000; // upper bound (exclusive, we clamp to stay strictly below this)

    // Simple deterministic hash from destination name so price looks random but is stable
    let hash = 0;
    for (let i = 0; i < destination.length; i++) {
      hash = (hash + destination.charCodeAt(i)) % 100000;
    }

    const range = max - min;
    const raw = min + (hash % range); // value in [min, max)
    const rounded = Math.round(raw / 100) * 100; // round to nearest 100
    const clamped = Math.min(rounded, 14900); // ensure strictly less than 15000

    return `₹${clamped.toLocaleString('en-IN')}`;
  };

  // Generate descriptions for destinations
  const generateDescription = (destination: string) => {
    const descriptions: { [key: string]: string } = {
      'paris': 'City of love and lights',
      'london': 'Historic charm meets modern culture',
      'new york': 'The city that never sleeps',
      'tokyo': 'Modern city with rich culture',
      'dubai': 'Luxury and innovation combined',
      'singapore': 'Garden city of the future',
      'bangkok': 'Vibrant street life and temples',
      'bali': 'Tropical paradise with beautiful beaches',
      'goa': 'Sun, sand, and vibrant nightlife',
      'kerala': 'God\'s own country with backwaters',
      'rajasthan': 'Land of kings and palaces',
      'himachal': 'Himalayan beauty and adventure',
      'uttarakhand': 'Spiritual journey in mountains',
      'kashmir': 'Paradise on earth'
    };
    
    return descriptions[destination.toLowerCase()] || 'Amazing destination to explore';
  };

  // Static fallback destinations
  const staticDestinations = [
    {
      id: 1,
      name: 'Bali, Indonesia',
      slug: 'bali',
      image: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400',
      rating: 4.8,
      price: generatePrice('Bali, Indonesia'),
      description: 'Tropical paradise with beautiful beaches'
    },
    {
      id: 2,
      name: 'Paris, France',
      slug: 'paris',
      image: 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=400',
      rating: 4.9,
      price: generatePrice('Paris, France'),
      description: 'City of love and lights'
    },
    {
      id: 3,
      name: 'Tokyo, Japan',
      slug: 'tokyo',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
      rating: 4.7,
      price: generatePrice('Tokyo, Japan'),
      description: 'Modern city with rich culture'
    },
    {
      id: 4,
      name: 'New York, USA',
      slug: 'new-york',
      image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400',
      rating: 4.6,
      price: generatePrice('New York, USA'),
      description: 'The city that never sleeps'
    }
  ];

  const closeProfile = () => {
    setShowProfile(false);
    setIsChangePasswordView(false);
    setChangePasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setChangePasswordMessage(null);
  };

  const openProfile = async () => {
    try {
      setProfileError('');
      setShowProfile(true);
      setProfileLoading(true);
      // Try localStorage first for quick display
      try {
      const saved = localStorage.getItem('user');
        if (saved) {
          const parsed = JSON.parse(saved);
          setProfile((prev) => ({ ...prev, name: parsed.name, email: parsed.email, phone: parsed.phone }));
        }
      } catch {}

      // Fetch latest from backend if JWT is present
      const token = localStorage.getItem('token');
      if (token) {
        const res = await fetch(`${apiBaseUrl}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (res.ok) {
          setProfile({ name: data?.user?.name, email: data?.user?.email, phone: data?.user?.phone });
        } else {
          // keep local values; show error softly
          setProfileError(data?.message || 'Failed to load profile');
        }
      }
    } catch (e: any) {
      setProfileError(e?.message || 'Failed to load profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleOpenChangePassword = () => {
    setChangePasswordMessage(null);
    setChangePasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setIsChangePasswordView(true);
  };

  const handleChangePassword = async () => {
    setChangePasswordMessage(null);
    const { currentPassword, newPassword, confirmPassword } = changePasswordData;
    if (!currentPassword || !newPassword || !confirmPassword) {
      setChangePasswordMessage({ type: 'error', text: 'Please fill in all password fields.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setChangePasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (currentPassword === newPassword) {
      setChangePasswordMessage({ type: 'error', text: 'New password must be different from current password.' });
      return;
    }
    if (!passwordRegex.test(newPassword)) {
      setChangePasswordMessage({ type: 'error', text: 'Password must be 8+ chars with uppercase letter, number, and special character.' });
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setChangePasswordMessage({ type: 'error', text: 'You must be logged in to change password.' });
      return;
    }

    setChangePasswordLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/users/me/password`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setChangePasswordMessage({ type: 'success', text: data?.message || 'Password updated successfully.' });
        setChangePasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setChangePasswordMessage({ type: 'error', text: data?.message || 'Failed to update password.' });
      }
    } catch (error) {
      setChangePasswordMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const handleProfileForgotPasswordRequest = async () => {
    const email = (profileForgotData.email || profile?.email || user?.email || '').trim();
    if (!email) {
      setProfileForgotError('Please enter your email address.');
      return;
    }
    if (!emailRegex.test(email)) {
      setProfileForgotError('Please enter a valid email address.');
      return;
    }
    setProfileForgotError('');
    setProfileForgotStatus('');
    setProfileForgotLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setProfileForgotStatus('We sent a verification code to your email. Enter it below to reset your password.');
        setProfileForgotStage('reset');
        setProfileForgotData((prev) => ({ ...prev, email }));
      } else {
        setProfileForgotError(data?.message || 'Failed to send reset code.');
      }
    } catch (err) {
      setProfileForgotError('Network error. Please try again.');
    } finally {
      setProfileForgotLoading(false);
    }
  };

  const handleProfileResetPassword = async () => {
    if (!profileForgotData.code.trim()) {
      setProfileForgotError('Enter the verification code.');
      return;
    }
    if (!passwordRegex.test(profileForgotData.newPassword)) {
      setProfileForgotError('Password must be 8+ chars and include uppercase letter, number, and special character.');
      return;
    }
    if (profileForgotData.newPassword !== profileForgotData.confirmPassword) {
      setProfileForgotError('Passwords do not match.');
      return;
    }

    setProfileForgotError('');
    setProfileForgotStatus('');
    setProfileForgotLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: (profileForgotData.email || profile?.email || user?.email || '').trim(),
          code: profileForgotData.code.trim(),
          newPassword: profileForgotData.newPassword,
          confirmPassword: profileForgotData.confirmPassword
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setProfileForgotStatus('Password reset successful! You can now log in with the new password.');
        setProfileForgotError('');
        setProfileForgotStage('request');
        setProfileForgotData({ email: '', code: '', newPassword: '', confirmPassword: '' });
      } else {
        setProfileForgotError(data?.message || 'Failed to reset password.');
      }
    } catch (err) {
      setProfileForgotError('Network error. Please try again.');
    } finally {
      setProfileForgotLoading(false);
    }
  };

  const features = [
    {
      icon: <MapPin className="h-8 w-8" />,
      title: 'Smart Search',
      description: 'Find your perfect destination with AI-powered recommendations'
    },
    {
      icon: <Calendar className="h-8 w-8" />,
      title: 'Easy Booking',
      description: 'Book flights, hotels, and activities in one place'
    },
    {
      icon: <Compass className="h-8 w-8" />,
      title: 'Travel Guides',
      description: 'Get insider tips and detailed travel guides'
    },
    {
      icon: <Camera className="h-8 w-8" />,
      title: 'Share Memories',
      description: 'Share your travel experiences with the community'
    }
  ];

  return (
    <div className="min-h-screen hero-gradient animate-fade-in-up">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center animate-slide-in-left">
              <MapPin className="h-6 w-6 text-red-600 mr-2" />
              <h1 className="text-xl font-semibold text-gray-900">Travel Planner</h1>
            </div>
            
            <div className="flex items-center space-x-4 animate-slide-in">
              <UserNotificationBell bookings={userBookings} onOpenBookings={onOpenBookings} />
              <button
                onClick={onOpenBookings}
                className="flex items-center text-sm text-gray-700 hover:text-red-600 transition-colors duration-200"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                My Bookings
              </button>
              
              <button
                onClick={openProfile}
                className="flex items-center text-sm text-gray-700 hover:text-red-600 transition-colors duration-200"
                title="Profile"
              >
                <User className="h-4 w-4 mr-2" />
                Profile
              </button>
              
              <button
                onClick={onLogout}
                className="flex items-center text-sm text-red-600 hover:text-red-700 transition-colors duration-200"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-red-600 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 hero-pattern opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h2 className="text-4xl md:text-5xl text-white mb-6 animate-fade-in-up delay-100">
            Welcome back, {user?.name}! 👋
          </h2>
          <p className="text-xl text-white/90 mb-8 animate-fade-in-up delay-200">
            Where would you like to explore next?
          </p>
          
          {/* Custom Search Interface */}
          <div className="max-w-2xl mx-auto relative animate-scale-in delay-300">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400 z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleSearchKeyPress}
                placeholder="Search destinations, cities, countries..."
                className="w-full pl-16 pr-32 py-4 text-lg text-gray-800 placeholder-gray-500 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border-0 focus:shadow-xl focus:ring-2 focus:ring-white/30 transition-all duration-300"
              />
              <button
                onClick={handleSearch}
                disabled={searchLoading || !searchQuery.trim()}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-base font-semibold rounded-xl disabled:opacity-60 disabled:cursor-not-allowed shadow-md transition-all duration-300"
              >
                {searchLoading ? (
                  <span className="flex items-center">
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Searching...
                  </span>
                ) : 'Search'}
              </button>
            </div>
          </div>
        </div>
      </section>



      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeProfile}></div>
          <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-md mx-4 p-6 z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">My Profile</h3>
              <button onClick={closeProfile} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {profileError && (
              <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-400 text-red-700 rounded-lg text-sm">{profileError}</div>
            )}

            {isChangePasswordView ? (
              <div>
                <button
                  onClick={() => {
                    setIsChangePasswordView(false);
                    setChangePasswordMessage(null);
                  }}
                  className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back to profile
                </button>
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-gray-600" /> Change Password
                </h4>
                {changePasswordMessage && (
                  <div className={`mb-4 rounded-lg p-3 text-sm ${
                    changePasswordMessage.type === 'success'
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {changePasswordMessage.text}
                  </div>
                )}
                <div className="space-y-3">
                  <input
                    type="password"
                    placeholder="Current password"
                    value={changePasswordData.currentPassword}
                    onChange={(e) => setChangePasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <input
                    type="password"
                    placeholder="New password"
                    value={changePasswordData.newPassword}
                    onChange={(e) => setChangePasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={changePasswordData.confirmPassword}
                    onChange={(e) => setChangePasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={changePasswordLoading}
                  className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-60"
                >
                  {changePasswordLoading ? 'Updating...' : 'Update Password'}
                </button>
                <div className="mt-4 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileForgot((prev) => !prev);
                      setProfileForgotError('');
                      setProfileForgotStatus('');
                      setProfileForgotStage('request');
                      setProfileForgotData({
                        email: profile?.email || user?.email || '',
                        code: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Forgot current password?
                  </button>
                  {showProfileForgot && (
                    <div className="mt-3 space-y-2 text-sm">
                      {profileForgotError && (
                        <div className="rounded-lg p-2 bg-red-50 text-red-700 border border-red-200 text-xs">
                          {profileForgotError}
                        </div>
                      )}
                      {profileForgotStatus && (
                        <div className="rounded-lg p-2 bg-green-50 text-green-700 border border-green-200 text-xs">
                          {profileForgotStatus}
                        </div>
                      )}
                      <input
                        type="email"
                        placeholder="Email"
                        value={profileForgotData.email || profile?.email || user?.email || ''}
                        onChange={(e) => setProfileForgotData((prev) => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-xs"
                      />
                      {profileForgotStage === 'request' ? (
                        <button
                          type="button"
                          onClick={handleProfileForgotPasswordRequest}
                          disabled={profileForgotLoading}
                          className="w-full bg-gray-900 hover:bg-gray-800 text-white py-2 rounded-lg font-medium text-xs disabled:opacity-60"
                        >
                          {profileForgotLoading ? 'Sending code...' : 'Send reset code'}
                        </button>
                      ) : (
                        <>
                          <input
                            type="text"
                            placeholder="Verification code"
                            value={profileForgotData.code}
                            onChange={(e) => setProfileForgotData((prev) => ({ ...prev, code: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-xs"
                          />
                          <input
                            type="password"
                            placeholder="New password"
                            value={profileForgotData.newPassword}
                            onChange={(e) => setProfileForgotData((prev) => ({ ...prev, newPassword: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-xs"
                          />
                          <input
                            type="password"
                            placeholder="Confirm new password"
                            value={profileForgotData.confirmPassword}
                            onChange={(e) => setProfileForgotData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleProfileResetPassword}
                            disabled={profileForgotLoading}
                            className="w-full bg-gray-900 hover:bg-gray-800 text-white py-2 rounded-lg font-medium text-xs disabled:opacity-60"
                          >
                            {profileForgotLoading ? 'Resetting...' : 'Reset password with code'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <User className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-gray-900 text-lg">{profile?.name || user?.name || 'User'}</div>
                    <div className="text-sm text-gray-600 flex items-center mt-1">
                      <Mail className="h-4 w-4 mr-2 text-blue-600" /> 
                      <span className="truncate">{profile?.email || user?.email || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 mr-3 text-gray-600" /> 
                    <span className="text-gray-700">{profile?.phone || 'Not provided'}</span>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3">
                  <button
                    onClick={handleOpenChangePassword}
                    className="w-full border border-gray-300 text-gray-800 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Change Password
                  </button>
                  <button onClick={closeProfile} className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                    Close
                  </button>
                </div>
              </>
            )}

            {profileLoading && (
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading latest details…
              </div>
            )}

            {!isChangePasswordView && profileLoading && (
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading latest details…
              </div>
            )}
          </div>
        </div>
      )}

      {/* Search Results Sheet Modal */}
      {showSearchSheet && (
        <div className="fixed inset-0 z-[9999] flex flex-col justify-end animate-fade-in">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowSearchSheet(false)}></div>
          <div className="relative bg-white w-full max-w-4xl mx-auto rounded-t-3xl shadow-2xl max-h-[85vh] overflow-hidden animate-slide-up mb-0"
               style={{ 
                 marginBottom: '0',
                 alignSelf: 'center'
               }}>
            {/* Sheet Handle */}
            <div className="flex justify-center py-3 bg-gray-50 rounded-t-3xl border-b">
              <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
            </div>
            
            {/* Sheet Header */}
            <div className="flex items-center justify-between p-6 border-b bg-white">
              <div>
                <h3 className="text-2xl font-display font-bold text-gray-900">
                  Search Results for "{searchQuery}"
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {searchLoading ? 'Searching for famous places...' : `Found ${searchResults.length} amazing places`}
                </p>
              </div>
              <button
                onClick={() => setShowSearchSheet(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="h-6 w-6 text-gray-600" />
              </button>
            </div>

            {/* Sheet Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {/* Loading State */}
              {searchLoading && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-red-600 mx-auto mb-4" />
                    <p className="text-gray-600">Discovering amazing places for you...</p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {searchError && !searchLoading && (
                <div className="text-center py-12">
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
                    <p className="text-red-700 font-semibold">Search Error</p>
                    <p className="text-red-600 text-sm">{searchError}</p>
                  </div>
                  <button
                    onClick={handleSearch}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* Results Grid */}
              {!searchLoading && !searchError && searchResults.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResults.map((place: any, index: number) => (
                    <div key={place.id || index} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
                      <div className="relative overflow-hidden h-48">
                        {place.image ? (
                          <img
                            src={place.image}
                            alt={place.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=300&fit=crop`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                            <MapPin className="h-12 w-12 text-white" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <p className="text-white font-semibold text-sm">{place.name}</p>
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="text-lg font-display font-bold text-gray-900 line-clamp-1">{place.name}</h4>
                          {place.rating && (
                            <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-full ml-2">
                              <Star className="h-3 w-3 text-yellow-400 fill-current" />
                              <span className="text-xs font-semibold text-gray-700 ml-1">{place.rating}</span>
                            </div>
                          )}
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{place.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-red-600">{place.price}</span>
                          <button
                            onClick={() => {
                              setShowSearchSheet(false);
                              if (onBookDestination) {
                                const user = localStorage.getItem('user');
                                const userId = user ? JSON.parse(user).id : null;
                                const slug = place.slug + (userId ? `?ref=${userId}` : '');
                                onBookDestination(slug);
                              }
                            }}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-all duration-300 shadow-sm hover:scale-105"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* No Results State */}
              {!searchLoading && !searchError && searchResults.length === 0 && searchQuery && (
                <div className="text-center py-12">
                  <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-gray-900 mb-2">No places found</h4>
                  <p className="text-gray-600 mb-6">Try searching for a different destination or city.</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in-up">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-black-600 mb-4">
              Everything you need for your perfect trip
            </h3>
            <p className="text-base text-gray-600 max-w-2xl mx-auto">
              Plan, book, and enjoy your travels with our comprehensive platform
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className={`card text-center p-5 group cursor-pointer animate-fade-in-up delay-${(index + 1) * 100}`}>
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-brand-100 to-travel-sky/20 text-brand-600 rounded-xl mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-md">
                  {feature.icon}
                </div>
                <h4 className="text-lg font-display font-bold text-gray-900 mb-2">{feature.title}</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Popular Destinations */}
      <section className="py-20 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in-up">
            <h5 className="text-2xl md:text-3xl font-display font-bold text-black-600 mb-4">
              Popular Destinations
            </h5>
            <p className="text-subtitle max-w-2xl mx-auto">
              {destinationsLoading ? 'Loading amazing places...' : 'Discover amazing places loved by travelers worldwide'}
            </p>
          </div>

          {/* Error State */}
          {destinationsError && (
            <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-400 text-red-700 rounded-lg max-w-2xl mx-auto">
              <p className="font-semibold">Failed to load destinations</p>
              <p className="text-sm">{destinationsError}</p>
            </div>
          )}

          {/* Loading State */}
          {destinationsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="card overflow-hidden animate-pulse">
                  <div className="w-full h-40 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-gray-200 rounded w-20"></div>
                      <div className="h-7 bg-gray-200 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Destinations Grid */
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {popularDestinations.map((destination: any, index: number) => (
                <div key={destination.id || index} className={`card overflow-hidden group animate-fade-in-up delay-${(index + 1) * 150}`}>
                  <div className="relative overflow-hidden">
                    <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
                      {destination.image ? (
                        <img
                          src={destination.image}
                          alt={destination.name}
                          className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const fallback = document.createElement('div');
                            fallback.className = 'flex flex-col items-center justify-center h-full text-gray-400 p-4';
                            fallback.innerHTML = `
                              <svg class="w-8 h-8 mb-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                              </svg>
                              <span class="text-xs">${destination.name}</span>
                            `;
                            target.parentElement?.appendChild(fallback);
                          }}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                          <svg className="w-8 h-8 mb-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                          <span className="text-xs">{destination.name}</span>
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <button className="absolute top-3 right-3 p-1.5 glass-strong rounded-lg hover:bg-white/30 transition-all duration-300">
                      <Heart className="h-4 w-4 text-white hover:text-red-400 transition-colors" />
                    </button>
                    <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="text-white font-semibold text-sm">{destination.name}</span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-base font-display font-bold text-gray-900 truncate">{destination.name}</h4>
                      <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-full">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        <span className="text-xs font-semibold text-gray-700 ml-1">{destination.rating}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-xs mb-4 line-clamp-2">{destination.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-brand-600">{destination.price}</span>
                      <button
                        onClick={() => {
                          if (onBookDestination) {
                            const user = localStorage.getItem('user');
                            const userId = user ? JSON.parse(user).id : null;
                            const slug = destination.slug + (userId ? `?ref=${userId}` : '');
                            onBookDestination(slug);
                          }
                        }}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-all duration-300 shadow-sm group-hover:scale-105"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="relative py-8 bg-gradient-to-r from-travel-ocean via-travel-sky to-brand-600 text-white overflow-hidden">
        <div className="absolute inset-0 hero-pattern opacity-20"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h3 className="text-lg md:text-xl font-display font-bold mb-4 animate-fade-in-up">
            Ready to start your next adventure?
          </h3>
          <p className="text-sm mb-6 opacity-90 max-w-2xl mx-auto animate-fade-in-up delay-200">
            Join millions of travelers who trust us with their dream vacations
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-in-up delay-400">
            <button
              onClick={() => onOpenDestinations && onOpenDestinations()}
              className="btn-primary bg-white text-travel-ocean hover:bg-gray-50 shadow-xl animate-glow"
            >
              🌍 Explore Destinations
            </button>
            <button
              onClick={onOpenGuides}
              className="btn-secondary border-white text-white hover:bg-white hover:text-travel-ocean glass-strong"
            >
              📚 View Travel Guides
            </button>
          </div>
        </div>
      </section>

      {/* Compact Footer */}
      <footer className="bg-gray-900 text-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-3 animate-fade-in-up">
            <MapPin className="h-6 w-6 text-brand-500 mr-2 animate-float" />
            <h4 className="text-lg font-display font-bold">Travel Planner</h4>
          </div>
          <p className="text-gray-400 text-sm mb-4 animate-fade-in-up delay-200">
            Your trusted companion for unforgettable journeys
          </p>
          <div className="flex justify-center space-x-3 animate-fade-in-up delay-400">
            <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse"></div>
            <div className="w-1.5 h-1.5 bg-travel-sky rounded-full animate-pulse delay-100"></div>
            <div className="w-1.5 h-1.5 bg-travel-sunset rounded-full animate-pulse delay-200"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
