const mongoose = require('mongoose');

const loginEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['user', 'admin'], required: true },
    email: { type: String },
    provider: { type: String, default: 'password' },
    success: { type: Boolean, default: true },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LoginEvent', loginEventSchema);
