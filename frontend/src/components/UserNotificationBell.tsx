import { useState, useEffect, useRef } from 'react';
import { Bell, Calendar, CheckCircle, AlertTriangle } from 'lucide-react';

interface UserNotificationBellProps {
  bookings: any[];
  onOpenBookings?: () => void;
}

interface UserNotification {
  id: string;
  type: 'upcoming' | 'completed' | 'cancelled';
  title: string;
  message: string;
  timestamp: string;
}

function normalizeDate(value: string | Date) {
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function formatTimeLabel(timestamp: string) {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
}

export function UserNotificationBell({ bookings, onOpenBookings }: UserNotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Derive simple notifications from bookings
  useEffect(() => {
    if (!Array.isArray(bookings) || bookings.length === 0) {
      setNotifications([]);
      return;
    }

    const today = normalizeDate(new Date());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const safeBookings = bookings.filter((b) => !!b && b.checkIn && b.checkOut);

    // Upcoming (today or tomorrow, not cancelled)
    const upcoming = safeBookings
      .filter((b) => {
        const checkIn = normalizeDate(b.checkIn);
        return (
          checkIn >= today &&
          checkIn <= tomorrow &&
          b.status !== 'cancelled' &&
          b.status !== 'rejected'
        );
      })
      .sort((a, b) => new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime());

    // Latest completed (checkout in the past, not cancelled)
    const completed = safeBookings
      .filter((b) => {
        const checkOut = normalizeDate(b.checkOut);
        return checkOut < today && b.status !== 'cancelled' && b.status !== 'rejected';
      })
      .sort((a, b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime());

    // Latest cancelled
    const cancelled = safeBookings
      .filter((b) => b.status === 'cancelled')
      .sort((a, b) => new Date(b.updatedAt || b.checkIn).getTime() - new Date(a.updatedAt || a.checkIn).getTime());

    const nextNotifications: UserNotification[] = [];

    if (upcoming[0]) {
      nextNotifications.push({
        id: `${upcoming[0]._id || 'upcoming'}-upcoming`,
        type: 'upcoming',
        title: 'Upcoming stay',
        message: `Your stay at ${upcoming[0].hotelName || 'the hotel'} starts on ${new Date(
          upcoming[0].checkIn
        ).toLocaleDateString()}. You can still edit or cancel until check-in day.`,
        timestamp: upcoming[0].checkIn
      });
    }

    if (completed[0]) {
      nextNotifications.push({
        id: `${completed[0]._id || 'completed'}-completed`,
        type: 'completed',
        title: 'Trip completed',
        message: `Hope you enjoyed your stay at ${completed[0].hotelName || 'the hotel'}.`,
        timestamp: completed[0].checkOut
      });
    }

    if (cancelled[0]) {
      const hotelName = cancelled[0].hotelName || 'the hotel';
      const amount = Number((cancelled[0] as any).totalAmount) || 0;
      const currency = (cancelled[0] as any).currency || 'INR';
      const halfAmount = amount > 0 ? amount / 2 : 0;

      const refundMessage = amount > 0
        ? `Your booking for ${hotelName} was cancelled. 50% (${currency} ${halfAmount.toLocaleString()}) will be refunded to you within a few days.`
        : `Your booking for ${hotelName} was cancelled. 50% of the booking amount will be refunded to you within a few days.`;

      nextNotifications.push({
        id: `${cancelled[0]._id || 'cancelled'}-cancelled`,
        type: 'cancelled',
        title: 'Booking cancelled',
        message: refundMessage,
        timestamp: cancelled[0].updatedAt || cancelled[0].checkIn
      });
    }

    setNotifications(nextNotifications);
  }, [bookings]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const handleNotificationClick = (notification: UserNotification) => {
    setReadIds((prev) => (prev.includes(notification.id) ? prev : [...prev, notification.id]));
    if (onOpenBookings) {
      onOpenBookings();
    }
    setIsOpen(false);
  };

  const getIcon = (type: UserNotification['type']) => {
    if (type === 'upcoming') return <Calendar className="h-5 w-5 text-blue-600" />;
    if (type === 'completed') return <CheckCircle className="h-5 w-5 text-green-600" />;
    return <AlertTriangle className="h-5 w-5 text-red-600" />;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-40 max-h-80 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => setReadIds(notifications.map((n) => n.id))}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-gray-500 text-sm">
                <p>No notifications yet</p>
                <p className="text-xs text-gray-400 mt-1">We’ll show booking updates here.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 flex items-start gap-3 ${
                    readIds.includes(notification.id) ? 'bg-white' : 'bg-blue-50'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="mt-0.5 flex-shrink-0">{getIcon(notification.type)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{notification.title}</p>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{notification.message}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {formatTimeLabel(notification.timestamp)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
