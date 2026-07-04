const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['owner', 'tenant'], required: true }, // Owner listing vs Tenant vacancy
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
  maxStayWeeks: { type: Number, max: 3 }, // For short-term
  genderPreference: { type: String, enum: ['male', 'female', 'other', 'any'] },
  roomType: { type: String, enum: ['single', 'double', 'triple', 'family'] },
  amenities: [String],
  rules: [String],
  images: [String],
  description: String,
  isActive: { type: Boolean, default: true },
  shortTermAvailability: [{
    from: Date,
    to: Date,
    availableSlots: Number
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Listing', listingSchema);