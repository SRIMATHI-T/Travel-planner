import { useEffect, useState } from 'react';
import { 
  Shield, User, Mail, BadgeCheck, Phone,
  ArrowLeft, LogOut, RefreshCw, Settings, 
  Crown, Camera, Star,
  Bell, AlertCircle, CheckCircle
} from 'lucide-react';
import { Page } from '../types/navigation';

interface AdminProfileProps {
  navigate: (page: Page) => void;
  onLogout: () => void;
}

interface MeResponse {
  user?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    isVerified?: boolean;
    createdAt?: string;
    updatedAt?: string;
    lastLoginAt?: string;
  };
}

export default function AdminProfile({ navigate, onLogout }: AdminProfileProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [me, setMe] = useState<MeResponse['user'] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          // Do not send user to login automatically from admin flow
          navigate('admin-dashboard');
          return;
        }
        const res = await fetch('http://localhost:5000/api/users/me', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (res.status === 401) {
          // Avoid clearing token and forcing logout from this page
          setError('Unauthorized to view profile.');
          navigate('admin-dashboard');
          return;
        }
        const data: MeResponse = await res.json();
        setMe(data.user || null);
        setError('');
      } catch (e: any) {
        setError(e?.message || 'Failed to load profile');
        setToast({
          message: 'Failed to load profile data',
          type: 'error'
        });
        setTimeout(() => setToast(null), 3000);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };
    run();
  }, [navigate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('admin-dashboard');
        return;
      }
      const res = await fetch('http://localhost:5000/api/users/me', {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.status === 401) {
        setError('Unauthorized to view profile.');
        navigate('admin-dashboard');
        return;
      }
      const data: MeResponse = await res.json();
      setMe(data.user || null);
      setToast({
        message: 'Profile refreshed successfully',
        type: 'success'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e: any) {
      setError(e?.message || 'Failed to refresh profile');
      setToast({
        message: 'Failed to refresh profile',
        type: 'error'
      });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setRefreshing(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg animate-slide-in-right ${
          toast.type === 'success' ? 'bg-green-500 text-white' :
          toast.type === 'error' ? 'bg-red-500 text-white' :
          'bg-blue-500 text-white'
        }`}>
          <div className="flex items-center space-x-2">
            {toast.type === 'success' && <CheckCircle className="h-5 w-5" />}
            {toast.type === 'error' && <AlertCircle className="h-5 w-5" />}
            {toast.type === 'info' && <Bell className="h-5 w-5" />}
            <span className="font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Enhanced Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Admin Profile
                </h1>
                <p className="text-sm text-gray-500">Manage your administrator account</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Back to Dashboard */}
              <button
                onClick={() => navigate('admin-dashboard')}
                className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all duration-200"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </button>
              
              {/* Logout */}
              <button
                onClick={onLogout}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm font-medium hover:from-red-600 hover:to-red-700 shadow-lg transition-all duration-200"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-lg text-gray-600">Loading your profile...</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we fetch your data</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg shadow-lg">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
              <div>
                <h3 className="text-lg font-medium text-red-800">Error Loading Profile</h3>
                <p className="text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        ) : !me ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-lg shadow-lg">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-yellow-500 mr-3" />
              <div>
                <h3 className="text-lg font-medium text-yellow-800">Profile Not Found</h3>
                <p className="text-yellow-700 mt-1">Unable to load profile information</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {/* Clean Profile Information */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">My Profile</h2>
              
              <div className="space-y-6">
                {/* Profile Avatar and Name */}
                <div className="text-center mb-8">
                  <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                    {me.name?.charAt(0)?.toUpperCase() || 'A'}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{me.name}</h3>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  {/* Email */}
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span className="text-gray-700">{me.email}</span>
                  </div>

                  {/* Phone */}
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-green-600" />
                    <span className="text-gray-700">1234567891</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
