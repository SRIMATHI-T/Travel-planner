 import { useState, useEffect } from 'react';
 import { Page } from '../App';
 import { Loader2, LogOut } from 'lucide-react';

 interface UserDashboardProps {
   navigate: (page: Page) => void;
 }

export function UserDashboard({ navigate }: UserDashboardProps) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/bookings/my', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('login'); // Assuming a general login page; adjust if separate user login exists
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold">My Bookings</h1>
          <button onClick={handleLogout} className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </button>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center text-gray-600"><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Loading...</div>
        ) : error ? (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="p-6 bg-white rounded-xl shadow text-gray-700">No bookings found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((b: any) => (
              <div key={b._id} className="bg-white rounded-xl shadow p-4">
                <div className="text-lg font-semibold text-gray-900">{b.hotelName || 'Destination'}</div>
                <div className="text-xs text-gray-500 mb-1">ID: {b._id}</div>
                <div className="text-sm text-gray-600 mb-2">{b.roomType} • {b.rooms} room(s) • {b.members} member(s)</div>
                <div className="text-sm text-gray-700 mb-2">{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()} ({b.nights} nights)</div>
                <div className="mt-2 text-sm text-gray-700">Status: 
                  <span className={`font-medium capitalize ${
                    b.status === 'approved' ? 'text-green-600' :
                    b.status === 'rejected' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {b.status}
                  </span>
                </div>
                <div className="mt-2 font-bold text-red-600">{b.currency || 'INR'} {b.totalAmount}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}