const Booking = require('../models/Booking');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Feedback = require('../models/Feedback');

async function getAllBookings(req, res) {
  try {
    // Fetch all bookings with user information
    const bookings = await Booking.find({})
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Transform the data to include user info in a more accessible format
    const formattedBookings = bookings.map(booking => ({
      _id: booking._id,
      user: {
        name: booking.userId ? booking.userId.name : booking.userName,
        email: booking.userId ? booking.userId.email : booking.userEmail,
        phone: booking.userId ? booking.userId.phone : booking.userPhone
      },
      hotelName: booking.hotelName,
      roomType: booking.roomType,
      rooms: booking.rooms,
      members: booking.members,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nights,
      totalAmount: booking.totalAmount,
      currency: booking.currency,
      status: booking.status,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt
    }));

    res.json({ bookings: formattedBookings });
  } catch (error) {
    console.error('Failed to fetch bookings:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
}

async function updateBookingStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Find and update the booking
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update the booking status
    booking.status = status;
    await booking.save();

    // If booking is approved, we might want to send confirmation email/SMS
    // If booking is rejected, we might want to send rejection notification
    // For now, we'll just update the status

    res.json({ 
      message: `Booking ${status} successfully`, 
      booking: {
        _id: booking._id,
        status: booking.status,
        updatedAt: booking.updatedAt
      }
    });
  } catch (error) {
    console.error('Failed to update booking status:', error);
    res.status(500).json({ message: 'Failed to update booking status' });
  }
}

// Get all users for admin management
async function getAllUsers(req, res) {
  try {
    const users = await User.find({})
      .select('name email isVerified status createdAt updatedAt lastLogin')
      .sort({ createdAt: -1 });

    // Get user statistics
    const userStats = await Promise.all(
      users.map(async (user) => {
        const bookings = await Booking.find({ userId: user._id });
        const totalSpent = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
        
        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: 'user',
          isVerified: user.isVerified || false,
          status: user.status || 'active',
          registrationDate: user.createdAt,
          lastLogin: user.lastLogin,
          totalBookings: bookings.length,
          totalSpent: totalSpent
        };
      })
    );

    res.json(userStats);
  } catch (error) {
    console.error('Failed to fetch users:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
}

// Get dashboard statistics
async function getDashboardStats(req, res) {
  try {
    const totalUsers = await User.countDocuments();
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const approvedBookings = await Booking.countDocuments({ status: 'approved' });
    const rejectedBookings = await Booking.countDocuments({ status: 'rejected' });

    // Calculate total revenue from approved bookings
    const revenueAggregation = await Booking.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAggregation[0]?.total || 0;

    // Calculate monthly revenue
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const monthlyRevenueAggregation = await Booking.aggregate([
      { 
        $match: { 
          status: 'approved',
          createdAt: { $gte: currentMonth }
        }
      },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const monthlyRevenue = monthlyRevenueAggregation[0]?.total || 0;

    res.json({
      totalUsers,
      verifiedUsers,
      totalBookings,
      pendingBookings,
      approvedBookings,
      rejectedBookings,
      totalRevenue,
      monthlyRevenue,
      growthRate: 15.2 // This would be calculated based on historical data
    });
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
}

// Get recent bookings for dashboard
async function getRecentBookings(req, res) {
  try {
    const recentBookings = await Booking.find({})
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    const formattedBookings = recentBookings.map(booking => ({
      _id: booking._id,
      user: {
        name: booking.userId ? booking.userId.name : booking.userName,
        email: booking.userId ? booking.userId.email : booking.userEmail
      },
      hotelName: booking.hotelName,
      totalAmount: booking.totalAmount,
      status: booking.status,
      createdAt: booking.createdAt
    }));

    res.json(formattedBookings);
  } catch (error) {
    console.error('Failed to fetch recent bookings:', error);
    res.status(500).json({ message: 'Failed to fetch recent bookings' });
  }
}

// Update user status (activate/suspend/delete)
async function updateUserStatus(req, res) {
  try {
    const { id, action } = req.params;
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    switch (action) {
      case 'activate':
        user.status = 'active';
        break;
      case 'suspend':
        user.status = 'suspended';
        break;
      case 'verify':
        user.isVerified = true;
        break;
      case 'delete':
        await User.findByIdAndDelete(id);
        return res.json({ message: 'User deleted successfully' });
      default:
        return res.status(400).json({ message: 'Invalid action' });
    }

    await user.save();
    res.json({ message: `User ${action}d successfully`, user });
  } catch (error) {
    console.error('Failed to update user status:', error);
    res.status(500).json({ message: 'Failed to update user status' });
  }
}

// Bulk user actions
async function bulkUserAction(req, res) {
  try {
    const { action, userIds } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'Invalid user IDs' });
    }

    let updateData = {};
    switch (action) {
      case 'verify':
        updateData = { isVerified: true };
        break;
      case 'suspend':
        updateData = { status: 'suspended' };
        break;
      case 'activate':
        updateData = { status: 'active' };
        break;
      case 'delete':
        await User.deleteMany({ _id: { $in: userIds } });
        return res.json({ message: `${userIds.length} users deleted successfully` });
      default:
        return res.status(400).json({ message: 'Invalid action' });
    }

    const result = await User.updateMany(
      { _id: { $in: userIds } },
      updateData
    );

    res.json({ 
      message: `${result.modifiedCount} users ${action}d successfully`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Failed to perform bulk action:', error);
    res.status(500).json({ message: 'Failed to perform bulk action' });
  }
}

// Get detailed analytics data with time range support
async function getAnalytics(req, res) {
  try {
    const { range = '30d' } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (range) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Revenue analytics
    const revenueData = await Booking.aggregate([
      {
        $match: {
          status: 'approved',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          amount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Booking analytics
    const bookingData = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // User registration analytics
    const userData = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Booking status breakdown
    const statusBreakdown = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Calculate totals and growth
    const totalRevenue = await Booking.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    const adminCount = await Admin.countDocuments();
    const roleBreakdownData = [
      { role: 'Users', count: totalUsers },
      { role: 'Admins', count: adminCount }
    ].filter(item => item.count > 0);

    // Format data for response
    const analytics = {
      revenue: {
        daily: revenueData.map(item => ({
          date: item._id,
          amount: item.amount
        })),
        monthly: [], // Would need more complex aggregation for monthly data
        total: totalRevenue[0]?.total || 0,
        growth: 15.2 // This would be calculated based on historical comparison
      },
      bookings: {
        daily: bookingData.map(item => ({
          date: item._id,
          count: item.count
        })),
        statusBreakdown: statusBreakdown.map(item => {
          const total = statusBreakdown.reduce((sum, s) => sum + s.count, 0);
          return {
            status: item._id.charAt(0).toUpperCase() + item._id.slice(1),
            count: item.count,
            percentage: Math.round((item.count / total) * 100)
          };
        }),
        total: totalBookings,
        growth: 8.7 // This would be calculated based on historical comparison
      },
      users: {
        daily: userData.map(item => ({
          date: item._id,
          count: item.count
        })),
        roleBreakdown: roleBreakdownData.map(item => {
          const total = roleBreakdownData.reduce((sum, r) => sum + r.count, 0) || 1;
          return {
            role: item.role,
            count: item.count,
            percentage: Math.round((item.count / total) * 100)
          };
        }),
        total: totalUsers,
        growth: 12.4 // This would be calculated based on historical comparison
      },
      destinations: {
        popular: [
          { name: 'Bali, Indonesia', bookings: 245, revenue: 4250000 },
          { name: 'Paris, France', bookings: 198, revenue: 3850000 },
          { name: 'Tokyo, Japan', bookings: 187, revenue: 3650000 },
          { name: 'Dubai, UAE', bookings: 156, revenue: 2950000 },
          { name: 'New York, USA', bookings: 134, revenue: 2650000 }
        ],
        growth: [
          { destination: 'Bali', growth: 23.5 },
          { destination: 'Tokyo', growth: 18.2 },
          { destination: 'Dubai', growth: 15.8 }
        ]
      }
    };

    res.json(analytics);
  } catch (error) {
    console.error('Failed to fetch analytics:', error);
    res.status(500).json({ message: 'Failed to fetch analytics data' });
  }
}

// Admin Feedback Management Functions
async function getAllFeedback(req, res) {
  try {
    const { page = 1, limit = 20, status, destination, rating } = req.query;
    
    const skip = (page - 1) * limit;
    const query = {};
    
    // Apply filters
    if (status === 'approved') query.isApproved = true;
    if (status === 'pending') query.isApproved = false;
    if (destination) query.destination = new RegExp(destination, 'i');
    if (rating) query.overallRating = parseInt(rating);
    
    const feedback = await Feedback.find(query)
      .populate('userId', 'name email')
      .populate('bookingId', 'hotelName checkIn checkOut')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Feedback.countDocuments(query);
    
    // Get feedback statistics
    const stats = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          totalFeedback: { $sum: 1 },
          averageRating: { $avg: '$overallRating' },
          approvedCount: { $sum: { $cond: ['$isApproved', 1, 0] } },
          pendingCount: { $sum: { $cond: ['$isApproved', 0, 1] } },
          recommendationCount: { $sum: { $cond: ['$wouldRecommend', 1, 0] } }
        }
      }
    ]);
    
    const feedbackStats = stats[0] || {
      totalFeedback: 0,
      averageRating: 0,
      approvedCount: 0,
      pendingCount: 0,
      recommendationCount: 0
    };
    
    res.json({
      feedback,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      },
      stats: {
        ...feedbackStats,
        recommendationPercentage: feedbackStats.totalFeedback > 0 
          ? Math.round((feedbackStats.recommendationCount / feedbackStats.totalFeedback) * 100) 
          : 0
      }
    });
    
  } catch (error) {
    console.error('Failed to fetch feedback:', error);
    res.status(500).json({ message: 'Failed to fetch feedback' });
  }
}

async function updateFeedbackStatus(req, res) {
  try {
    const { feedbackId } = req.params;
    const { isApproved, businessResponse } = req.body;
    const adminId = req.user.id;
    
    const updateData = {
      isApproved,
      moderatedAt: new Date(),
      moderatedBy: adminId
    };
    
    if (businessResponse) {
      updateData.businessResponse = businessResponse;
      updateData.businessResponseAt = new Date();
    }
    
    const feedback = await Feedback.findByIdAndUpdate(
      feedbackId,
      updateData,
      { new: true }
    ).populate('userId', 'name email');
    
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    
    res.json({
      message: `Feedback ${isApproved ? 'approved' : 'rejected'} successfully`,
      feedback
    });
    
  } catch (error) {
    console.error('Failed to update feedback:', error);
    res.status(500).json({ message: 'Failed to update feedback status' });
  }
}

async function deleteFeedback(req, res) {
  try {
    const { feedbackId } = req.params;
    
    const feedback = await Feedback.findByIdAndDelete(feedbackId);
    
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    
    res.json({ message: 'Feedback deleted successfully' });
    
  } catch (error) {
    console.error('Failed to delete feedback:', error);
    res.status(500).json({ message: 'Failed to delete feedback' });
  }
}

async function getFeedbackAnalytics(req, res) {
  try {
    // Rating distribution
    const ratingDistribution = await Feedback.aggregate([
      {
        $group: {
          _id: '$overallRating',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Destination feedback stats
    const destinationStats = await Feedback.aggregate([
      {
        $group: {
          _id: '$destination',
          averageRating: { $avg: '$overallRating' },
          totalFeedback: { $sum: 1 },
          recommendations: { $sum: { $cond: ['$wouldRecommend', 1, 0] } }
        }
      },
      { $sort: { totalFeedback: -1 } },
      { $limit: 10 }
    ]);
    
    // Monthly feedback trends
    const monthlyTrends = await Feedback.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$submittedAt' },
            month: { $month: '$submittedAt' }
          },
          count: { $sum: 1 },
          averageRating: { $avg: '$overallRating' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);
    
    // Detailed ratings breakdown
    const detailedRatings = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          avgService: { $avg: '$serviceRating' },
          avgCleanliness: { $avg: '$cleanlinessRating' },
          avgValue: { $avg: '$valueRating' },
          avgLocation: { $avg: '$locationRating' },
          avgAmenities: { $avg: '$amenitiesRating' }
        }
      }
    ]);
    
    res.json({
      ratingDistribution: ratingDistribution.map(item => ({
        rating: item._id,
        count: item.count
      })),
      destinationStats: destinationStats.map(item => ({
        destination: item._id,
        averageRating: Math.round(item.averageRating * 10) / 10,
        totalFeedback: item.totalFeedback,
        recommendationRate: Math.round((item.recommendations / item.totalFeedback) * 100)
      })),
      monthlyTrends: monthlyTrends.map(item => ({
        month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
        count: item.count,
        averageRating: Math.round(item.averageRating * 10) / 10
      })),
      detailedRatings: detailedRatings[0] || {
        avgService: 0,
        avgCleanliness: 0,
        avgValue: 0,
        avgLocation: 0,
        avgAmenities: 0
      }
    });
    
  } catch (error) {
    console.error('Failed to fetch feedback analytics:', error);
    res.status(500).json({ message: 'Failed to fetch feedback analytics' });
  }
}

module.exports = {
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
};
