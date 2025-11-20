const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  userName: String,
  userEmail: String,
  userPhone: String,
  userAddress: String,
  hotelId: String,
  hotelName: String,
  roomType: String,
  rooms: { type: Number, required: true },
  members: { type: Number, required: true },
  capacityPerRoom: { type: Number, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  nights: { type: Number, required: true },
  pricePerRoomPerNight: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  totalAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'confirmed', 'approved', 'rejected', 'cancelled'], default: 'pending', index: true },
  paymentProvider: { type: String, enum: ['razorpay', 'stripe', 'paypal', 'mock'], default: 'mock' },
  paymentId: String,
  refundId: String,
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);