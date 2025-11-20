const mongoose = require('mongoose');

const QuoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    topics: [{ type: String, trim: true }],
  },
  { _id: false }
);

const GuidePersonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true },
    avatarUrl: { type: String, trim: true },
    bio: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    quotes: [QuoteSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('GuidePerson', GuidePersonSchema);
