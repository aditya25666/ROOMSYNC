const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['owner', 'tenant'], required: true },
  location: {
    address: String,
    city: String,
    state: String,
    lat: Number,
    lng: Number
  },
  rent: { type: Number, required: true },
  pricingType: { type: String, enum: ['weekly', 'monthly'], default: 'monthly' },
  totalSlots: { type: Number, required: true },
  occupiedSlots: { type: Number, default: 0 },
  stayType: { type: String, enum: ['short', 'long'], required: true },
  genderPreference: { type: String, enum: ['male', 'female', 'other', 'any'], default: 'any' },
  roomType: { type: String, enum: ['single', 'double', 'triple', 'family'] },
  roomSize: { type: String, enum: ['1rk', '1bhk', '2bhk', '3bhk', '4bhk', 'studio', 'villa'], default: '1bhk' },
  amenities: [String],
  rules: [String],
  images: [String],
  description: String,
  isActive: { type: Boolean, default: true },
  promotionPlan: { type: String, enum: ['free', 'featured'], default: 'free' },
  featuredUntil: Date,
  featuredAt: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Listing', listingSchema);
