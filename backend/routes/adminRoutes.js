const express = require('express');
const auth = require('../middleware/auth');
const { 
  getAllBookings, 
  updateBookingStatus,
  getAllUsers,
  getDashboardStats,
  getRecentBookings,
  updateUserStatus,
  bulkUserAction,
  getAnalytics,
  getAllFeedback,
  updateFeedbackStatus,
  deleteFeedback,
  getFeedbackAnalytics
} = require('../controllers/adminController');

const router = express.Router();

// Admin authentication middleware
const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Admin routes

// Booking Management
router.get('/bookings', auth(), adminAuth, getAllBookings);
router.patch('/bookings/:id/status', auth(), adminAuth, updateBookingStatus);

// User Management  
router.get('/users', auth(), adminAuth, getAllUsers);
router.patch('/users/:id/:action', auth(), adminAuth, updateUserStatus);
router.post('/users/bulk', auth(), adminAuth, bulkUserAction);

// Dashboard
router.get('/dashboard-stats', auth(), adminAuth, getDashboardStats);
router.get('/recent-bookings', auth(), adminAuth, getRecentBookings);

// Analytics
router.get('/analytics', auth(), adminAuth, getAnalytics);

// Feedback Management
router.get('/feedback', auth(), adminAuth, getAllFeedback);
router.patch('/feedback/:feedbackId/status', auth(), adminAuth, updateFeedbackStatus);
router.delete('/feedback/:feedbackId', auth(), adminAuth, deleteFeedback);
router.get('/feedback-analytics', auth(), adminAuth, getFeedbackAnalytics);

// Notifications (mock endpoints for demo)
router.get('/notifications', auth(), adminAuth, (req, res) => {
  // Return mock notifications
  const mockNotifications = [
    {
      id: '1',
      type: 'booking',
      title: 'New Booking Request',
      message: 'John Doe has booked Grand Palace Hotel for ₹24,999',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      isRead: false,
      priority: 'high'
    },
    {
      id: '2',
      type: 'payment',
      title: 'Payment Received',
      message: 'Payment of ₹24,999 successfully processed',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      isRead: false,
      priority: 'medium'
    }
  ];
  res.json(mockNotifications);
});

router.get('/notifications/recent', auth(), adminAuth, (req, res) => {
  // Return recent notifications for real-time polling
  const recentNotifications = [];
  
  // Simulate random notifications for demo
  if (Math.random() > 0.8) { // 20% chance
    const types = ['booking', 'payment', 'user', 'system'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    
    recentNotifications.push({
      id: `${Date.now()}`,
      type: randomType,
      data: {
        id: `${randomType.toUpperCase()}${Date.now()}`,
        timestamp: new Date().toISOString(),
        message: `New ${randomType} event occurred`
      }
    });
  }
  
  res.json(recentNotifications);
});

router.patch('/notifications/:id/read', auth(), adminAuth, (req, res) => {
  res.json({ message: 'Notification marked as read' });
});

router.patch('/notifications/mark-all-read', auth(), adminAuth, (req, res) => {
  res.json({ message: 'All notifications marked as read' });
});

router.delete('/notifications/:id', auth(), adminAuth, (req, res) => {
  res.json({ message: 'Notification deleted' });
});

module.exports = router;
