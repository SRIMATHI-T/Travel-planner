import { MapPin, Users, Shield, ArrowRight, Globe, Star } from 'lucide-react';
import { Page } from '../App';
import { useState } from 'react';

interface LandingPageProps {
  navigate: (page: Page, options?: { id?: string; showExplore?: boolean }) => void;
}

export function LandingPage({ navigate }: LandingPageProps) {
  const [error, setError] = useState<string | null>(null);

  const handleStartExplore = async () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const signupData = localStorage.getItem('signupData');

    if (token && signupData) {
      // User is logged in, go to wander-guide page
      navigate('wander-guide');
    } else {
      // User not logged in, redirect to landing (login)
      navigate('landing');
    }
  };

  // Mock signup/login function to simulate storing user data
  const handleAuth = async (type: 'signup' | 'login') => {
    try {
      // Replace with actual API call when backend is available
      const mockResponse = {
        token: 'mock-jwt-token',
        user: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1 (555) 123-4567',
        },
      };

      // Store token and user data in localStorage
      localStorage.setItem('token', mockResponse.token);
      localStorage.setItem('signupData', JSON.stringify(mockResponse.user));

      // Navigate to wander-guide after successful auth
      navigate('wander-guide');
    } catch (err) {
      setError(`Failed to ${type}. Please try again.`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg"
            alt="Travel Background"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          {/* Logo and Brand */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <MapPin className="h-16 w-16 text-red-600" />
              <h1 className="text-5xl font-bold text-gray-900">WanderGuide</h1>
            </div>
            <p className="text-2xl text-gray-600 max-w-3xl mx-auto">
              Your Ultimate Travel Planning Companion
            </p>
            <p className="text-lg text-gray-500 mt-4 max-w-2xl mx-auto">
              Discover amazing destinations, plan perfect trips, and create unforgettable memories
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-center text-red-600 mb-6">
              {error}
            </div>
          )}

          {/* Main Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-16">
            {/* Travel Searcher Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Travel Searcher</h3>
              <p className="text-gray-600 mb-6">
                Join as a traveler to discover destinations, plan trips, and book accommodations
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => handleAuth('signup')}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 flex items-center justify-center"
                >
                  Sign Up <ArrowRight className="ml-2 h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate('login')}
                  className="w-full border-2 border-blue-600 text-blue-600 py-3 px-6 rounded-xl font-semibold hover:bg-blue-50 transition-all duration-300"
                >
                  Login
                </button>
              </div>
            </div>

            {/* Start Explore Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="h-10 w-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Start Exploring</h3>
              <p className="text-gray-600 mb-6">
                Begin your journey immediately and discover amazing travel destinations
              </p>
              <button
                onClick={handleStartExplore}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 flex items-center justify-center"
              >
                Explore Now <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>

            {/* Admin Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="h-10 w-10 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Admin Portal</h3>
              <p className="text-gray-600 mb-6">
                Manage users, destinations, bookings, and platform operations
              </p>
              <button
                onClick={() => navigate('admin-dashboard')}
                className="w-full bg-red-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-red-700 transition-all duration-300 flex items-center justify-center"
              >
                Admin Login <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Features Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Why Choose WanderGuide?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Curated Destinations</h3>
                <p className="text-gray-600">Hand-picked destinations with detailed guides and local insights</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Community Driven</h3>
                <p className="text-gray-600">Connect with fellow travelers and share experiences</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure & Reliable</h3>
                <p className="text-gray-600">Your data is protected with enterprise-grade security</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}