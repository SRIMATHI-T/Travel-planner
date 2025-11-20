const Feedback = require('../models/Feedback');
const Booking = require('../models/Booking');

// Create new feedback
const createFeedback = async (req, res) => {
  try {
    const userId = req.user.sub;
    console.log('📝 Creating feedback for user:', userId);
    const {
      bookingId,
      destination,
      overallRating,
      overallExperience,
      serviceRating,
      cleanlinessRating,
      valueRating,
      locationRating,
      amenitiesRating,
      detailedFeedback,
      wouldRecommend
    } = req.body;

    // Validate required fields
    if (!overallRating || !destination || !overallExperience) {
      return res.status(400).json({
        message: 'Overall rating, destination, and overall experience are required'
      });
    }

    // Validate rating values
    if (overallRating < 1 || overallRating > 5) {
      return res.status(400).json({
        message: 'Overall rating must be between 1 and 5'
      });
    }

    // Validate overall experience value
    const validExperiences = ['excellent', 'good', 'average', 'poor', 'terrible'];
    if (!validExperiences.includes(overallExperience)) {
      return res.status(400).json({
        message: 'Invalid overall experience value'
      });
    }

    // Validate optional rating fields
    const optionalRatings = {
      serviceRating,
      cleanlinessRating,
      valueRating,
      locationRating,
      amenitiesRating
    };

    for (const [field, value] of Object.entries(optionalRatings)) {
      if (value && (value < 0 || value > 5)) {
        return res.status(400).json({
          message: `${field} must be between 0 and 5`
        });
      }
    }

    // Validate text length
    if (detailedFeedback && detailedFeedback.length > 2000) {
      return res.status(400).json({
        message: 'Detailed feedback cannot exceed 2000 characters'
      });
    }

    // Validate destination
    if (destination.trim().length === 0) {
      return res.status(400).json({
        message: 'Destination cannot be empty'
      });
    }

    // Verify booking belongs to user (if bookingId provided)
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking || booking.userId.toString() !== userId) {
        return res.status(403).json({
          message: 'Invalid booking or access denied'
        });
      }
    }

    // Check if feedback already exists for this booking
    if (bookingId) {
      const existingFeedback = await Feedback.findOne({
        userId,
        bookingId
      });

      if (existingFeedback) {
        return res.status(400).json({
          message: 'Feedback already submitted for this booking'
        });
      }
    }

    // Create new feedback
    const feedback = new Feedback({
      userId,
      bookingId: bookingId || null,
      destination,
      overallRating: parseInt(overallRating),
      overallExperience,
      serviceRating: parseInt(serviceRating) || 0,
      cleanlinessRating: parseInt(cleanlinessRating) || 0,
      valueRating: parseInt(valueRating) || 0,
      locationRating: parseInt(locationRating) || 0,
      amenitiesRating: parseInt(amenitiesRating) || 0,
      detailedFeedback: detailedFeedback ? detailedFeedback.trim() : '',
      wouldRecommend: wouldRecommend !== null ? wouldRecommend : true,
      submittedAt: new Date()
    });

    await feedback.save();
    console.log('✅ Feedback saved successfully with ID:', feedback._id);

    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedback: {
        id: feedback._id,
        destination: feedback.destination,
        overallRating: feedback.overallRating,
        submittedAt: feedback.submittedAt
      }
    });

  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({
      message: 'Failed to submit feedback',
      error: error.message
    });
  }
};

// Get feedback by destination (public endpoint)
const getFeedbackByDestination = async (req, res) => {
  try {
    const { destination } = req.params;
    const { page = 1, limit = 10, sortBy = 'submittedAt', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const feedback = await Feedback.find({
      destination: new RegExp(destination, 'i'),
      isApproved: true,
      isPublic: true
    })
    .populate('userId', 'name')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .select('-__v');

    const total = await Feedback.countDocuments({
      destination: new RegExp(destination, 'i'),
      isApproved: true,
      isPublic: true
    });

    // Calculate average ratings
    const ratingStats = await Feedback.aggregate([
      {
        $match: {
          destination: new RegExp(destination, 'i'),
          isApproved: true,
          isPublic: true
        }
      },
      {
        $group: {
          _id: null,
          averageOverallRating: { $avg: '$overallRating' },
          averageServiceRating: { $avg: '$serviceRating' },
          averageCleanlinessRating: { $avg: '$cleanlinessRating' },
          averageValueRating: { $avg: '$valueRating' },
          averageLocationRating: { $avg: '$locationRating' },
          averageAmenitiesRating: { $avg: '$amenitiesRating' },
          totalReviews: { $sum: 1 },
          recommendationCount: {
            $sum: { $cond: [{ $eq: ['$wouldRecommend', true] }, 1, 0] }
          }
        }
      }
    ]);

    const stats = ratingStats[0] || {
      averageOverallRating: 0,
      averageServiceRating: 0,
      averageCleanlinessRating: 0,
      averageValueRating: 0,
      averageLocationRating: 0,
      averageAmenitiesRating: 0,
      totalReviews: 0,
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
        ...stats,
        recommendationPercentage: stats.totalReviews > 0 
          ? Math.round((stats.recommendationCount / stats.totalReviews) * 100)
          : 0
      }
    });

  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({
      message: 'Failed to fetch feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get user's own feedback
const getUserFeedback = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const feedback = await Feedback.find({ userId })
      .populate('bookingId', 'hotelName checkIn checkOut')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    const total = await Feedback.countDocuments({ userId });

    res.json({
      feedback,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching user feedback:', error);
    res.status(500).json({
      message: 'Failed to fetch your feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update feedback (within 24 hours of submission)
const updateFeedback = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { feedbackId } = req.params;
    const updateData = req.body;

    // Find the feedback
    const feedback = await Feedback.findById(feedbackId);
    
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check ownership
    if (feedback.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if within 24 hours of submission
    const now = new Date();
    const submissionTime = new Date(feedback.submittedAt);
    const hoursDifference = (now - submissionTime) / (1000 * 60 * 60);

    if (hoursDifference > 24) {
      return res.status(400).json({
        message: 'Feedback can only be updated within 24 hours of submission'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'overallRating', 'overallExperience', 'serviceRating',
      'cleanlinessRating', 'valueRating', 'locationRating',
      'amenitiesRating', 'detailedFeedback', 'wouldRecommend'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (updateData[field] !== undefined) {
        updates[field] = updateData[field];
      }
    });

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      feedbackId,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Feedback updated successfully',
      feedback: updatedFeedback
    });

  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({
      message: 'Failed to update feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete feedback (within 24 hours of submission)
const deleteFeedback = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { feedbackId } = req.params;

    const feedback = await Feedback.findById(feedbackId);
    
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check ownership
    if (feedback.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if within 24 hours of submission
    const now = new Date();
    const submissionTime = new Date(feedback.submittedAt);
    const hoursDifference = (now - submissionTime) / (1000 * 60 * 60);

    if (hoursDifference > 24) {
      return res.status(400).json({
        message: 'Feedback can only be deleted within 24 hours of submission'
      });
    }

    await Feedback.findByIdAndDelete(feedbackId);

    res.json({ message: 'Feedback deleted successfully' });

  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({
      message: 'Failed to delete feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  createFeedback,
  getFeedbackByDestination,
  getUserFeedback,
  updateFeedback,
  deleteFeedback
};
