const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  placeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  address: { type: String },
  isPopular: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  popularityScore: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  userRatingsTotal: { type: Number, default: 0 },
  location: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  photos: [{
    name: String,
    widthPx: Number,
    heightPx: Number,
    url: String
  }],
  types: [String],
  businessStatus: String,
  websiteUri: String,
  internationalPhoneNumber: String,
  note: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Destination', destinationSchema);