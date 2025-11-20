import { useState } from 'react';
import LandingPage from './components/LandingPage';
import OtpVerificationPage from './components/OtpVerificationPage';
import TravelMainPage from './components/TravelMainPage';
import AdminDashboard from './components/AdminDashboard';

export type Page = 'landing' | 'otp-verification' | 'travel-main' | 'admin-dashboard';

// Type guard to check if string is a valid Page
const isValidPage = (page: string): page is Page => {
  return ['landing', 'otp-verification', 'travel-main', 'admin-dashboard'].includes(page);
};

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [otpData, setOtpData] = useState<{ email: string; isSignup: boolean } | null>(null);

  const navigate = (page: Page | string, data?: any) => {
    if (page === 'otp-verification' && data) {
      setOtpData(data);
    }
    
    // Ensure the page is a valid Page type before setting
    if (isValidPage(page)) {
      setCurrentPage(page);
    } else {
      console.warn(`Invalid page: ${page}`);
      setCurrentPage('landing'); // Default fallback
    }
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('token', userData.id); // Store token
    localStorage.setItem('user', JSON.stringify(userData));
    
    if (userData.role === 'admin') {
      navigate('admin-dashboard');
    } else {
      navigate('travel-main');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('landing');
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage navigate={navigate} />;
      case 'otp-verification':
        return <OtpVerificationPage 
          navigate={navigate} 
          email={otpData?.email || ''} 
          isSignup={otpData?.isSignup || false}
          onLogin={handleLogin}
        />;
      case 'travel-main':
        return <TravelMainPage user={user} onLogout={handleLogout} />;
      case 'admin-dashboard':
        return <AdminDashboard user={user} onLogout={handleLogout} navigate={navigate} />;
      default:
        return <LandingPage navigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderCurrentPage()}
    </div>
  );
}

export default App;
