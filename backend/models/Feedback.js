const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  // User and booking information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: false // Optional in case booking is deleted
  },
  destination: {
    type: String,
    required: true
  },
  
  // Overall rating and experience
  overallRating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  overallExperience: {
    type: String,
    enum: ['excellent', 'good', 'average', 'poor', 'terrible'],
    required: false
  },
  
  // Detailed ratings
  serviceRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  cleanlinessRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  valueRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  locationRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  amenitiesRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  
  // Detailed feedback
  detailedFeedback: {
    type: String,
    maxLength: 2000
  },
  
  // Recommendation
  wouldRecommend: {
    type: Boolean,
    required: false
  },
  
  // Metadata
  submittedAt: {
    type: Date,
    default: Date.now
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  
  // Admin moderation
  isApproved: {
    type: Boolean,
    default: true
  },
  moderatedAt: {
    type: Date
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  
  // Response from business (future feature)
  businessResponse: {
    type: String,
    maxLength: 1000
  },
  businessResponseAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
feedbackSchema.index({ destination: 1, overallRating: -1 });
feedbackSchema.index({ userId: 1, submittedAt: -1 });
feedbackSchema.index({ bookingId: 1 });
feedbackSchema.index({ isApproved: 1, isPublic: 1 });

// Virtual for average of all detailed ratings
feedbackSchema.virtual('averageDetailedRating').get(function() {
  const ratings = [
    this.serviceRating,
    this.cleanlinessRating,
    this.valueRating,
    this.locationRating,
    this.amenitiesRating
  ].filter(rating => rating > 0);
  
  if (ratings.length === 0) return 0;
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
});

// Method to check if feedback is complete
feedbackSchema.methods.isComplete = function() {
  return this.overallRating > 0 && this.overallExperience && this.detailedFeedback;
};

const Feedback = mongoose.model('Feedback', feedbackSchema);

module.exports = Feedback;
