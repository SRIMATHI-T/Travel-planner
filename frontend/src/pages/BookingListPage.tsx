import { useEffect, useState } from 'react';
import { Page } from '../types/navigation';
import { Calendar, Home, Loader2, Download, XCircle, Pencil, Save, X } from 'lucide-react';

interface BookingListPageProps {
  navigate: (page: Page) => void;
}

export function BookingListPage({ navigate }: BookingListPageProps) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [cancellingId, setCancellingId] = useState<string>('');
  const [editingId, setEditingId] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [editForm, setEditForm] = useState<{ checkIn: string; checkOut: string; rooms: number; members: number }>({
    checkIn: '',
    checkOut: '',
    rooms: 1,
    members: 1,
  });

  function downloadAllAsPdf(list: any[]) {
    const win = window.open('', 'printAll');
    if (!win) return;
    const rows = list.map((b) => `
      <tr><th colspan="2" style="text-align:left;background:#f7f7f7">${b.hotelName || 'Destination'}${b._id ? ` — ID: ${b._id}` : ''}</th></tr>
      <tr><td>Dates</td><td>${new Date(b.checkIn).toLocaleDateString()} → ${new Date(b.checkOut).toLocaleDateString()} (${b.nights} nights)</td></tr>
      <tr><td>Rooms / Members</td><td>${b.rooms} room(s) / ${b.members} member(s)</td></tr>
      <tr><td>Status</td><td>${b.status}</td></tr>
      <tr><td>Total</td><td>${b.currency || 'INR'} ${b.totalAmount}</td></tr>
      <tr><td colspan="2" style="border-bottom:1px solid #ccc"></td></tr>
    `).join('');
    const html = `<!doctype html><html><head><title>My Bookings</title>
      <style>body{font-family:Arial;padding:24px;}h1{font-size:20px;margin-bottom:12px;}table{width:100%;border-collapse:collapse;}td,th{padding:6px 8px;}</style>
      </head><body>
      <h1>Booking History</h1>
      <table>${rows}</table>
      </body></html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  }

  function openEdit(b: any) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const checkInDate = new Date(b.checkIn);
    const checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());

    // Disallow editing only after check-in, or if booking is cancelled/rejected
    if (today > checkInDay || b.status === 'cancelled' || b.status === 'rejected') {
      return;
    }

    const toYmd = (d: string | Date) => {
      const dt = new Date(d);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const day = String(dt.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };
    setEditingId(b._id);
    setEditForm({
      checkIn: toYmd(b.checkIn),
      checkOut: toYmd(b.checkOut),
      rooms: Number(b.rooms) || 1,
      members: Number(b.members) || 1,
    });
  }

  function closeEdit() {
    setEditingId('');
    setSavingEdit(false);
  }

  async function saveEdit() {
    if (!editingId) return;
    try {
      setSavingEdit(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/bookings/${editingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          checkIn: editForm.checkIn,
          checkOut: editForm.checkOut,
          rooms: editForm.rooms,
          members: editForm.members,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to update booking');
      // Merge updated booking into list
      setBookings(prev => prev.map(b => (b._id === editingId ? { ...b, ...data.booking } : b)));
      closeEdit();
    } catch (e: any) {
      alert(e?.message || 'Failed to update booking');
    } finally {
      setSavingEdit(false);
    }
  }


  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/bookings', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (res.status === 401) {
          setError('Please log in to view your bookings.');
          setBookings([]);
          return;
        }
        if (!res.ok) throw new Error('Failed to load bookings');
        const data = await res.json();
        setBookings(data?.bookings || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load bookings');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function statusBadge(status: string, isCompleted: boolean) {
    if (isCompleted) return <span className="badge-info animate-pulse">✓ completed</span>;
    switch (status) {
      case 'approved':
        return <span className="badge-success animate-bounce-in">✓ approved</span>;
      case 'rejected':
        return <span className="badge-danger animate-fade-in">✗ rejected</span>;
      case 'cancelled':
        return <span className="badge-info">⊘ cancelled</span>;
      default:
        return <span className="badge-warning animate-pulse">⏳ pending</span>;
    }
  }

  async function handleCancel(id: string) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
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
      if (!res.ok) throw new Error(data?.message || 'Failed to cancel booking');
      setBookings(prev => prev.map(b => (b._id === id ? { ...b, status: data.booking?.status || 'cancelled' } : b)));
    } catch (e: any) {
      alert(e?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId('');
    }
  }

  return (
    <div className="min-h-screen hero-gradient animate-fade-in-up">
      {/* Enhanced Header */}
      <div className="glass-strong backdrop-blur-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-gray-900 animate-slide-in-left">
            📋 My Booking History
          </h1>
          <button
            onClick={() => {
              try {
                const saved = localStorage.getItem('user');
                const role = saved ? JSON.parse(saved)?.role : null;
                navigate(role === 'admin' ? 'admin-dashboard' : 'travel-main');
              } catch {
                navigate('travel-main');
              }
            }}
            className="btn-secondary hover:shadow-md transition-all duration-300 animate-slide-in"
          >
            <Home className="h-4 w-4 mr-2" /> Home
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="card-glass p-8 text-center animate-pulse">
              <Loader2 className="h-12 w-12 text-brand-600 animate-spin mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700">Loading your bookings...</p>
            </div>
          </div>
        ) : error ? (
          <div className="card-elevated p-6 border-l-4 border-red-400 bg-red-50 animate-fade-in-up">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-red-700 font-medium">{error}</span>
            </div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <div className="card-elevated p-12 max-w-md mx-auto animate-scale-in">
              <div className="w-20 h-20 bg-gradient-to-br from-brand-100 to-travel-sky/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Calendar className="h-10 w-10 text-brand-600" />
              </div>
              <h3 className="text-xl font-display font-bold text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-6">Start planning your next adventure!</p>
              <button 
                onClick={() => navigate('travel-main')}
                className="btn-primary animate-glow"
              >
                🌍 Start Exploring
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Enhanced Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="card p-6 text-center animate-fade-in-up delay-100">
                <div className="text-2xl font-bold text-brand-600">{bookings.length}</div>
                <div className="text-sm text-gray-600">Total Bookings</div>
              </div>
              <div className="card p-6 text-center animate-fade-in-up delay-200">
                <div className="text-2xl font-bold text-status-approved">
                  {bookings.filter(b => b.status === 'approved').length}
                </div>
                <div className="text-sm text-gray-600">Approved</div>
              </div>
              <div className="card p-6 text-center animate-fade-in-up delay-300">
                <div className="text-2xl font-bold text-status-pending">
                  {bookings.filter(b => b.status === 'pending').length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
            </div>
            
            <div className="flex justify-end mb-6 animate-fade-in-up delay-400">
              <button 
                onClick={() => downloadAllAsPdf(bookings)} 
                className="btn-secondary hover:shadow-md transition-all duration-300"
              >
                <Download className="h-4 w-4 mr-2" /> Download Report
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {bookings
                .slice()
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((b: any, index) => {
                const today = new Date();
                const isCompleted = today.getTime() > new Date(b.checkOut).getTime();
                const checkInDate = new Date(b.checkIn);
                const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                const startOfCheckIn = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
                // Allow edits/cancellation on the check-in day itself
                const canModifyByDate = startOfToday <= startOfCheckIn;
                const isCancelledOrRejected = b.status === 'cancelled' || b.status === 'rejected';
                const canCancel = canModifyByDate && !isCompleted && !isCancelledOrRejected;
                const canEdit = canModifyByDate && !isCompleted && !isCancelledOrRejected;
                return (
                  <div key={b._id || Math.random()} className={`card-elevated group animate-fade-in-up delay-${(index % 6 + 1) * 100}`}>
                    {/* Card Header */}
                    <div className="p-6 bg-gradient-to-r from-brand-50 to-travel-sky/10 border-b border-gray-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-display font-bold text-gray-900 group-hover:text-brand-600 transition-colors">
                            🏨 {b.hotelName || 'Destination'}
                          </h3>
                          {b._id && <div className="text-xs text-gray-500 font-mono">#{b._id.slice(-6)}</div>}
                        </div>
                        <div>{statusBadge(b.status || 'pending', isCompleted)}</div>
                      </div>
                    </div>
                    
                    {/* Card Body */}
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Room Type</span>
                        <span className="font-medium text-gray-900">{b.roomType}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-travel-ocean rounded-full mr-2"></div>
                          <span className="text-gray-600">{b.rooms} Room{b.rooms > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-travel-forest rounded-full mr-2"></div>
                          <span className="text-gray-600">{b.members} Guest{b.members > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      
                      <div className="glass p-4 rounded-xl">
                        <div className="flex items-center text-sm text-gray-700 mb-2">
                          <Calendar className="h-4 w-4 text-brand-600 mr-2" />
                          <span className="font-medium">Travel Dates</span>
                        </div>
                        <div className="text-sm space-y-1">
                          <div>📅 Check-in: <span className="font-medium">{new Date(b.checkIn).toLocaleDateString()}</span></div>
                          <div>📅 Check-out: <span className="font-medium">{new Date(b.checkOut).toLocaleDateString()}</span></div>
                          <div className="text-xs text-gray-500">({b.nights} night{b.nights > 1 ? 's' : ''})</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div>
                          <div className="text-xs text-gray-500">Total Amount</div>
                          <div className="text-2xl font-bold text-brand-600">
                            {b.currency || 'INR'} {b.totalAmount?.toLocaleString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {canEdit && (
                            <button
                              onClick={() => openEdit(b)}
                              className="btn-ghost text-xs p-2 hover:bg-blue-50 hover:text-blue-600 transition-all duration-300"
                              title="Edit booking"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {canCancel && (
                            <button
                              onClick={() => handleCancel(b._id)}
                              disabled={cancellingId === b._id}
                              className="btn-ghost text-xs p-2 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-all duration-300"
                              title="Cancel booking"
                            >
                              {cancellingId === b._id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <XCircle className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      {/* Enhanced Edit Modal */}
      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeEdit}></div>
          <div className="relative card-elevated w-full max-w-lg mx-4 p-0 animate-scale-in">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-brand-50 to-travel-sky/10 border-b border-gray-100">
              <h2 className="text-2xl font-display font-bold text-gray-900">✏️ Edit Booking</h2>
              <p className="text-sm text-gray-600 mt-1">Update your travel details</p>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Check-in Date</label>
                  <input
                    type="date"
                    value={editForm.checkIn}
                    onChange={(e) => setEditForm(prev => ({ ...prev, checkIn: e.target.value }))}
                    className="input-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Check-out Date</label>
                  <input
                    type="date"
                    value={editForm.checkOut}
                    onChange={(e) => setEditForm(prev => ({ ...prev, checkOut: e.target.value }))}
                    className="input-primary"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">🏨 Number of Rooms</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editForm.rooms}
                    onChange={(e) => setEditForm(prev => ({ ...prev, rooms: Number(e.target.value) }))}
                    className="input-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">👥 Number of Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editForm.members}
                    onChange={(e) => setEditForm(prev => ({ ...prev, members: Number(e.target.value) }))}
                    className="input-primary"
                  />
                </div>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={closeEdit}
                className="btn-secondary"
                disabled={savingEdit}
              >
                <X className="h-4 w-4 mr-2" /> Cancel
              </button>
              <button
                onClick={saveEdit}
                className="btn-success disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={savingEdit}
              >
                {savingEdit ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" /> Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

