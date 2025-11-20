import { useEffect, useState } from 'react';
import { Page } from '../types/navigation';
import { Home, Download } from 'lucide-react';

interface SimpleBookingHistoryProps {
  navigate: (page: Page) => void;
}

interface Booking {
  _id: string;
  hotelName: string;
  roomType: string;
  rooms: number;
  members: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  currency: string;
  status: 'pending' | 'approved' | 'confirmed' | 'rejected' | 'cancelled';
}

export function SimpleBookingHistory({ navigate }: SimpleBookingHistoryProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [cancellingId, setCancellingId] = useState<string>('');
  const [editForm, setEditForm] = useState<{ checkIn: string; checkOut: string; rooms: number; members: number}>({
    checkIn: '',
    checkOut: '',
    rooms: 1,
    members: 1
  });

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/bookings', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        
        if (response.ok) {
          const data = await response.json();
          setBookings(data.bookings || []);
        }
      } catch (error) {
        console.error('Failed to fetch bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'rejected').length;

  const getStatusBadge = (status: string, isCompleted: boolean) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    if (status === 'cancelled') {
      return `${baseClasses} bg-gray-100 text-gray-800`;
    }
    if (isCompleted) {
      return `${baseClasses} bg-blue-100 text-blue-700`;
    }
    // Upcoming/active bookings are treated as confirmed
    return `${baseClasses} bg-green-100 text-green-800`;
  };

  const getStatusLabel = (status: string, isCompleted: boolean) => {
    if (status === 'cancelled') {
      return 'Cancelled';
    }
    if (isCompleted) {
      return 'Completed';
    }
    return 'Confirmed';
  };

  const openEdit = (booking: Booking) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const checkInDate = new Date(booking.checkIn);
    const checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());

    // Allow edits on the check-in day; block only after
    if (today > checkInDay || booking.status === 'cancelled' || booking.status === 'rejected') {
      return;
    }

    const toYmd = (d: string | Date) => {
      const dt = new Date(d);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const day = String(dt.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    setEditingId(booking._id);
    setEditForm({
      checkIn: toYmd(booking.checkIn),
      checkOut: toYmd(booking.checkOut),
      rooms: booking.rooms,
      members: booking.members
    });
  };

  const closeEdit = () => {
    setEditingId('');
    setSavingEdit(false);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      setSavingEdit(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/bookings/${editingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          checkIn: editForm.checkIn,
          checkOut: editForm.checkOut,
          rooms: editForm.rooms,
          members: editForm.members
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Failed to update booking');
      }
      setBookings(prev => prev.map(b => (b._id === editingId ? { ...b, ...data.booking } : b)));
      closeEdit();
    } catch (err: any) {
      alert(err?.message || 'Failed to update booking');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      setCancellingId(id);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Failed to cancel booking');
      }
      setBookings(prev => prev.map(b => (b._id === id ? { ...b, status: data.booking?.status || 'cancelled' } : b)));
    } catch (err: any) {
      alert(err?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId('');
    }
  };

  const downloadReport = () => {
    const win = window.open('', 'printReport');
    if (!win) return;
    
    const rows = bookings.map((b) => `
      <tr><th colspan="2" style="text-align:left;background:#f7f7f7">${b.hotelName} — ID: ${b._id.slice(-6)}</th></tr>
      <tr><td>Status</td><td>${b.status}</td></tr>
      <tr><td>Room Type</td><td>${b.roomType || 'Standard'}</td></tr>
      <tr><td>Rooms / Guests</td><td>${b.rooms} room(s) / ${b.members} guest(s)</td></tr>
      <tr><td>Check-in</td><td>${new Date(b.checkIn).toLocaleDateString()}</td></tr>
      <tr><td>Check-out</td><td>${new Date(b.checkOut).toLocaleDateString()}</td></tr>
      <tr><td>Nights</td><td>${b.nights}</td></tr>
      <tr><td>Total Amount</td><td>${b.currency} ${b.totalAmount?.toLocaleString()}</td></tr>
      <tr><td colspan="2" style="border-bottom:1px solid #ccc"></td></tr>
    `).join('');

    const html = `<!doctype html>
      <html>
        <head>
          <title>Booking History Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            h1 { font-size: 24px; margin-bottom: 16px; color: #1f2937; }
            .stats { margin-bottom: 24px; display: flex; gap: 20px; }
            .stat { padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            td, th { padding: 8px 12px; text-align: left; }
            th { background: #f3f4f6; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>📋 Booking History Report</h1>
          <div class="stats">
            <div class="stat">
              <strong>Total Bookings:</strong> ${totalBookings}
            </div>
            <div class="stat">
              <strong>Confirmed:</strong> ${confirmedBookings}
            </div>
          </div>
          <table>${rows}</table>
        </body>
      </html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Booking History</h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={downloadReport}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>
            <button 
              onClick={() => navigate('travel-main')}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Home className="h-4 w-4" />
              Home
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-gray-900 mb-2">{totalBookings}</div>
            <div className="text-gray-600">Total Bookings</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{confirmedBookings}</div>
            <div className="text-gray-600">Confirmed</div>
          </div>
        </div>

        {/* Booking Cards */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-gray-500 text-lg">No bookings found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const today = new Date();
              const isCompleted = today.getTime() > new Date(booking.checkOut).getTime();
              const checkInDate = new Date(booking.checkIn);
              const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
              const startOfCheckIn = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
              // Allow edits/cancellation on the check-in day itself
              const canModifyByDate = startOfToday <= startOfCheckIn;
              const isCancelledOrRejected = booking.status === 'cancelled' || booking.status === 'rejected';
              const canCancel = canModifyByDate && !isCompleted && !isCancelledOrRejected;
              const canEdit = canModifyByDate && !isCompleted && !isCancelledOrRejected;
              return (
              <div key={booking._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
                {/* Card Header */}
                <div className="p-4 border-b bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-orange-500">🏨</span>
                      <h3 className="font-semibold text-gray-900 truncate">{booking.hotelName}</h3>
                    </div>
                    <span className={getStatusBadge(booking.status, isCompleted)}>
                      {getStatusLabel(booking.status, isCompleted)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">#{booking._id.slice(-6)}</p>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  {/* Room Info */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Room Type</span>
                    <span className="font-medium">{booking.roomType || 'Standard'}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-gray-600">{booking.rooms} Room</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600">{booking.members} Guests</span>
                    </div>
                  </div>

                  {/* Travel Dates */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-blue-600">📅</span>
                      <span className="text-sm font-medium text-gray-700">Travel Dates</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-blue-500">📅</span>
                        <span>Check-in: {new Date(booking.checkIn).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-500">📅</span>
                        <span>Check-out: {new Date(booking.checkOut).toLocaleDateString()}</span>
                      </div>
                      <div className="text-xs text-gray-500">({booking.nights} nights)</div>
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div className="pt-3 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total Amount</span>
                      <span className="text-lg font-bold text-red-600">
                        {booking.currency} {booking.totalAmount?.toLocaleString()}
                      </span>
                    </div>
                    {(canEdit || canCancel) && (
                      <div className="mt-3 flex items-center justify-end gap-2">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEdit(booking)}
                            className="text-xs px-3 py-1 rounded-md border border-blue-500 text-blue-600 hover:bg-blue-50"
                          >
                            Edit booking
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => handleCancel(booking._id)}
                            disabled={cancellingId === booking._id}
                            className="text-xs px-3 py-1 rounded-md border border-red-500 text-red-600 hover:bg-red-50 disabled:opacity-60"
                          >
                            {cancellingId === booking._id ? 'Cancelling...' : 'Cancel booking'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeEdit}></div>
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Edit booking</h2>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-in date</label>
                  <input
                    type="date"
                    value={editForm.checkIn}
                    onChange={(e) => setEditForm(prev => ({ ...prev, checkIn: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Check-out date</label>
                  <input
                    type="date"
                    value={editForm.checkOut}
                    onChange={(e) => setEditForm(prev => ({ ...prev, checkOut: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rooms</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editForm.rooms}
                    onChange={(e) => setEditForm(prev => ({ ...prev, rooms: Number(e.target.value) }))}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editForm.members}
                    onChange={(e) => setEditForm(prev => ({ ...prev, members: Number(e.target.value) }))}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button
                type="button"
                onClick={closeEdit}
                disabled={savingEdit}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={savingEdit}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
