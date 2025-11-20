import { useState, useEffect } from 'react';
import { MapPin, User, LogOut } from 'lucide-react';
import { Page } from '../types/navigation';

interface NavigationProps {
  currentPage: Page;
  navigate: (page: Page, options?: { id?: string; email?: string; isSignup?: boolean }) => void;
}

export function Navigation({ currentPage, navigate }: NavigationProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // Check if user is logged in (check for token in localStorage)
    const checkAuthStatus = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        setIsLoggedIn(true);
        try {
          const userData = JSON.parse(user);
          setUserName(userData.name || 'User');
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      } else {
        setIsLoggedIn(false);
        setUserName('');
      }
    };

    checkAuthStatus();

    // Listen for storage changes (when login/logout happens in other components)
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also check on focus (in case localStorage was modified in another tab)
    window.addEventListener('focus', checkAuthStatus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', checkAuthStatus);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserName('');
    
    // Dispatch custom event to notify other components about logout
    window.dispatchEvent(new Event('storage'));
    
    navigate('landing');
  };

  const mainNavItems = [
    { key: 'home' as Page, label: 'Home' },
    { key: 'wander-guide' as Page, label: 'Destinations' },
    { key: 'guides' as Page, label: 'Travel Guidance' },
    { key: 'hotels' as Page, label: 'Hotels' },
  ];

  const authItems = [
    { key: 'login' as Page, label: 'Login' },
    { key: 'signup' as Page, label: 'Sign Up' },
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Logo and Main navigation */}
          <div className="flex items-center space-x-8">
            <div 
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => navigate('home')}
            >
              <MapPin className="h-8 w-8 text-red-600" />
              <span className="text-2xl font-bold text-gray-900">WanderGuide</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              {mainNavItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  className={`px-3 py-2 text-sm font-medium transition-all duration-300 hover:scale-105 ${
                    currentPage === item.key || 
                    (currentPage.includes(item.key.replace('s', '')) && item.key !== 'home')
                      ? 'text-red-600 border-b-2 border-red-600'
                      : 'text-gray-700 hover:text-red-600 hover:border-b-2 hover:border-red-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Right side - Auth items */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => navigate('profile')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 hover:scale-105 flex items-center space-x-2 ${
                    currentPage === 'profile'
                      ? 'bg-red-600 text-white'
                      : 'text-gray-700 hover:text-red-600 border border-gray-300 hover:border-red-300'
                  }`}
                >
                  <User className="h-4 w-4" />
                  <span>{userName}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 hover:scale-105 text-red-600 border border-red-600 hover:bg-red-50 flex items-center space-x-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              authItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 hover:scale-105 ${
                    currentPage === item.key
                      ? item.key === 'signup'
                        ? 'bg-red-600 text-white'
                        : 'text-red-600 border border-red-600'
                      : item.key === 'signup'
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'text-gray-700 hover:text-red-600 border border-gray-300 hover:border-red-300'
                  }`}
                >
                  {item.label}
                </button>
              ))
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-700 hover:text-red-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}