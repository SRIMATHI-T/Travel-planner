import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import { HomePage } from './pages/HomePage';
import OtpVerificationPage from './components/OtpVerificationPage';
import TravelMainPage from './components/TravelMainPage';
import { ForgotPasswordPage } from './pages/ForgotPassword';
import { AdminLayout } from './admin/layouts/AdminLayout';
import { AdminDashboard } from './admin/pages/Dashboard/AdminDashboard';
import { UserManagement } from './admin/pages/Users/UserManagement';
import { AdvancedBookingManager } from './admin/pages/Bookings/AdvancedBookingManager';
import { AnalyticsDashboard } from './admin/pages/Analytics/AnalyticsDashboard';
import { BookingPage } from './pages/BookingPage';
import { SimpleBookingHistory } from './pages/BookingHistory';
import { GuideDetail } from './pages/GuideDetail';
import { DestinationDetail } from './pages/DestinationDetail';
import { DestinationsPage } from './pages/DestinationsPage';
import { SavedGuidesPage } from './pages/SavedGuidesPage';
import AdminProfile from './pages/AdminProfile';
import { WanderGuidePage } from './pages/WanderGuidePage';
import { SimpleFeedbackPage } from './pages/FeedbackPage';
import { FeedbackManagement } from './admin/pages/Feedback/FeedbackManagement';


export type Page = string;

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(() => {
    const savedPage = localStorage.getItem('currentPage');
    return savedPage || 'landing';
  });
  const [user, setUser] = useState<User | null>(null);
  const [otpData, setOtpData] = useState<{ email: string; isSignup: boolean } | null>(null);
  const [prefilledDestination, setPrefilledDestination] = useState<string | undefined>(undefined);
  const [selectedGuideId, setSelectedGuideId] = useState<string | undefined>(undefined);
  const [selectedDestinationId, setSelectedDestinationId] = useState<string | undefined>(undefined);

  // Hydrate session from localStorage so refresh doesn't log out
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsed: User = JSON.parse(savedUser);
        setUser(parsed);
        // Do not override currentPage on refresh
      }
    } catch {}
  }, []);

  const navigate = (page: Page, data?: any) => {
    if (page === 'otp-verification' && data) {
      setOtpData(data);
    }
    if (page === 'booking' && data?.destination) {
      setPrefilledDestination(data.destination);
    }
    if (page === 'guide-detail') {
      setSelectedGuideId(data?.guideId);
    }
    if (page === 'destination-detail') {
      setSelectedDestinationId(data?.destinationId);
    }
    setCurrentPage(page);
    localStorage.setItem('currentPage', page);
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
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
      case 'forgot-password':
        return <ForgotPasswordPage navigate={navigate} />;
      case 'otp-verification':
        return <OtpVerificationPage 
          navigate={navigate} 
          email={otpData?.email || ''} 
          isSignup={otpData?.isSignup || false}
          onLogin={handleLogin}
        />;
      case 'home':
        return <HomePage navigate={navigate} />;
      case 'travel-main':
        return <TravelMainPage 
          user={user} 
          onLogout={handleLogout}
          onBookDestination={(slug) => navigate('booking', { destination: slug })}
          onOpenBookings={() => navigate('bookings')}
          onOpenGuides={() => navigate('guide-detail')}
          onOpenDestinations={() => navigate('destinations')}
          onOpenSavedGuides={() => navigate('saved-guides')}
        />;
      case 'booking':
        return <BookingPage navigate={navigate} prefilledDestination={prefilledDestination} />;
      case 'bookings':
        return <SimpleBookingHistory navigate={navigate} />;
      case 'booking-manager':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <AdvancedBookingManager />
          </AdminLayout>
        );
      case 'admin-dashboard':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <AdminDashboard user={user} navigate={navigate} />
          </AdminLayout>
        );
      case 'admin-profile':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <AdminProfile navigate={navigate} onLogout={handleLogout} />
          </AdminLayout>
        );
      case 'user-management':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <UserManagement navigate={navigate} />
          </AdminLayout>
        );
      case 'analytics':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <AnalyticsDashboard />
          </AdminLayout>
        );
      case 'feedback-management':
        return (
          <AdminLayout currentPage={currentPage} navigate={navigate} onLogout={handleLogout} user={user}>
            <FeedbackManagement />
          </AdminLayout>
        );
      case 'destinations':
        return <DestinationsPage navigate={navigate} />;
      case 'guide-detail':
        return <GuideDetail guideId={selectedGuideId || 'paris-guide'} navigate={navigate} />;
      case 'destination-detail':
        return <DestinationDetail destinationId={selectedDestinationId || 'paris'} navigate={navigate} />;
      case 'saved-guides':
        return <SavedGuidesPage navigate={navigate} />;
      case 'wander-guide':
        return <WanderGuidePage navigate={navigate} />;
      case 'feedback':
        return <SimpleFeedbackPage navigate={navigate} />;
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