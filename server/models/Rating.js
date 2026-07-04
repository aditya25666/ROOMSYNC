const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  score: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date
});

ratingSchema.index({ reviewer: 1, application: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
