const mongoose = require('mongoose');
const applicationSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pending','selected','otp_sent','confirmed','rejected','withdrawn'], default: 'pending' },
  otp: String,
  otpExpiry: Date,
  appliedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Application', applicationSchema);
