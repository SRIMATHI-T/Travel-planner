import { useState, useEffect } from 'react';
import { 
  Shield, CheckCircle, XCircle, LogOut, RefreshCw, 
  Filter, Search, Users, Calendar, MapPin, 
  TrendingUp, AlertCircle, Bell, Download, 
  ArrowLeft, Clock, User, Eye, MoreVertical
} from 'lucide-react';
import { Page } from '../types/navigation';


interface BookingManagerProps {
  navigate: (page: Page) => void;
  onLogout: () => void;
}

interface BookingItem {
  _id: string;
  user: { name: string; email: string };
  hotelName: string;
  rooms: number;
  members: number;
  checkIn: string;
  checkOut: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  createdAt: string;
}

export default function BookingManager({ navigate, onLogout }: BookingManagerProps) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [bookingLoading, setBookingLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please log in to continue');
      navigate('landing');
      return;
    }
    // Pull initial filter from dashboard quick tabs
    const preset = localStorage.getItem('bookingFilter') as 'pending' | 'approved' | 'rejected' | null;
    if (preset) {
      setFilter(preset);
      localStorage.removeItem('bookingFilter');
    }
    fetchBookings();
  }, [navigate]);

  const fetchBookings = async () => {
    try {
      setBookingLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/admin/bookings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (res.status === 401) {
        localStorage.removeItem('token');
        navigate('landing');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (e) {
      console.error('Failed to fetch bookings', e);
      setToast({
        message: 'Failed to fetch bookings',
        type: 'error'
      });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setBookingLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
  };

  const updateBookingStatus = async (id: string, newStatus: 'approved' | 'rejected') => {
    setProcessingId(id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.status === 401) {
        localStorage.removeItem('token');
        navigate('landing');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to update booking status');
      }
      
      // Update local state optimistically
      setBookings(prev => prev.map(b => (b._id === id ? { ...b, status: newStatus } as BookingItem : b)));
      
      setToast({
        message: `Booking ${newStatus} successfully!`,
        type: 'success'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('Failed to update booking status', e);
      setToast({
        message: 'Failed to update booking status',
        type: 'error'
      });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter and search bookings
  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = filter === 'all' || booking.status === filter;
    const matchesSearch = searchTerm === '' || 
      booking.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.hotelName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    approved: bookings.filter(b => b.status === 'approved').length,
    rejected: bookings.filter(b => b.status === 'rejected').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length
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
                  Booking Manager
                </h1>
                <p className="text-sm text-gray-500">Manage and track all booking requests</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-all duration-200 shadow-sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
              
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1 flex items-center">
                  <TrendingUp className="h-4 w-4 mr-1 text-blue-500" />
                  Total Bookings
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-2">{stats.total.toLocaleString()}</p>
                <div className="flex items-center text-sm text-blue-600">
                  <span className="bg-blue-100 px-2 py-1 rounded-full text-xs font-medium">
                    All requests
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1 flex items-center">
                  <Clock className="h-4 w-4 mr-1 text-orange-500" />
                  Pending
                </p>
                <p className="text-3xl font-bold text-orange-600 mb-2">{stats.pending.toLocaleString()}</p>
                <div className="flex items-center">
                  {stats.pending > 0 && (
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium animate-pulse">
                      Needs review
                    </span>
                  )}
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1 flex items-center">
                  <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                  Approved
                </p>
                <p className="text-3xl font-bold text-green-600 mb-2">{stats.approved.toLocaleString()}</p>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500">
                    {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}% approved
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1 flex items-center">
                  <XCircle className="h-4 w-4 mr-1 text-red-500" />
                  Rejected
                </p>
                <p className="text-3xl font-bold text-red-600 mb-2">{stats.rejected.toLocaleString()}</p>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500">
                    {stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}% rejected
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <XCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-500/5 to-slate-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1 flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1 text-gray-500" />
                  Cancelled
                </p>
                <p className="text-3xl font-bold text-gray-600 mb-2">{stats.cancelled.toLocaleString()}</p>
                <div className="flex items-center text-sm">
                  <span className="text-gray-500">
                    {stats.total > 0 ? Math.round((stats.cancelled / stats.total) * 100) : 0}% cancelled
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-gray-500 to-slate-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Filters and Search */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-5 w-5 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">Filter:</span>
                </div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by name, email, or hotel..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-72 bg-white shadow-sm"
                />
              </div>
              
              <button
                onClick={() => {
                  setToast({ message: 'Exporting bookings...', type: 'info' });
                  setTimeout(() => setToast(null), 2000);
                }}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Bookings Table */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <Users className="h-6 w-6 mr-2 text-blue-600" />
                Booking Requests ({filteredBookings.length})
              </h3>
              <div className="text-sm text-gray-500">
                {filteredBookings.length} of {bookings.length} bookings
              </div>
            </div>
          </div>
          
          {bookingLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">Loading bookings...</p>
              <p className="text-sm text-gray-500 mt-1">Please wait while we fetch the latest data</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2" />
                        Booking ID
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Customer
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Destination
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Dates</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white/50 divide-y divide-gray-200">
                  {filteredBookings.map((booking, index) => (
                    <tr key={booking._id} className={`hover:bg-white/80 hover:shadow-md transition-all duration-200 ${
                      index % 2 === 0 ? 'bg-white/30' : 'bg-white/50'
                    }`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-blue-600">#{booking._id.slice(-6)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mr-3">
                            <span className="text-white font-semibold text-sm">
                              {booking.user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{booking.user.name}</div>
                            <div className="text-sm text-gray-500">{booking.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{booking.hotelName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">{formatDate(booking.checkIn)}</div>
                        <div className="text-sm text-gray-500">to {formatDate(booking.checkOut)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{booking.rooms} room(s)</div>
                        <div className="text-sm text-gray-500">{booking.members} guest(s)</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 text-xs font-bold rounded-full shadow-sm ${
                          booking.status === 'approved' ? 'bg-green-100 text-green-800 border border-green-200' :
                          booking.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                          booking.status === 'pending' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                          'bg-gray-100 text-gray-800 border border-gray-200'
                        }`}>
                          {booking.status === 'approved' && <CheckCircle className="h-3 w-3 mr-1" />}
                          {booking.status === 'rejected' && <XCircle className="h-3 w-3 mr-1" />}
                          {booking.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <div className="flex items-center">
                            <Eye className="h-4 w-4 text-gray-400" />
                            <span className="text-xs text-gray-500 ml-1">View</span>
                          </div>
                          <div className="relative group">
                            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                              <MoreVertical className="h-4 w-4 text-gray-400" />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredBookings.length === 0 && (
                <div className="p-12 text-center">
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
                    <Calendar className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
                  <p className="text-gray-500">
                    {filter !== 'all' 
                      ? `No ${filter} bookings match your search criteria.`
                      : searchTerm 
                        ? 'No bookings match your search criteria.'
                        : 'No bookings have been submitted yet.'
                    }
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}