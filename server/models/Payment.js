const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  agreement: { type: mongoose.Schema.Types.ObjectId, ref: 'Agreement' },
  type: {
    type: String,
    enum: ['listing_featured', 'owner_verification', 'agreement_document', 'subscription_plan'],
    required: true
  },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['paid', 'failed', 'refunded'], default: 'paid' },
  provider: { type: String, default: 'mock' },
  providerPaymentId: String,
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);
