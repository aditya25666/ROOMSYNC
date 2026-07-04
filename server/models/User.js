const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, required: true, min: 18 },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  activityType: { 
    type: String, 
    enum: ['student', 'professional', 'family', 'medical'], 
    required: true 
  },
  organization: { type: String }, // College/Company
  isVerified: { type: Boolean, default: false },
  verificationStatus: {
    type: String,
    enum: ['none', 'pending', 'verified'],
    default: 'none'
  },
  verificationPaidAt: Date,
  subscriptionPlan: {
    type: String,
    enum: ['free', 'single_listing', 'monthly_10', 'half_yearly_35', 'yearly_60', 'pro_yearly'],
    default: 'free'
  },
  subscriptionName: { type: String, default: 'Free' },
  subscriptionExpiresAt: Date,
  planPurchasedAt: Date,
  listingLimit: { type: Number, default: 0 },
  pdfFee: { type: Number, default: 49 },
  planBadge: {
    type: String,
    enum: ['none', 'special', 'pro'],
    default: 'none'
  },
  priorityDisplay: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  profilePic: String,
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
