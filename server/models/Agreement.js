const mongoose = require('mongoose');

const agreementSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['long-term', 'short-term', 'roommate'], required: true },
  terms: {
    rent: Number,
    deposit: Number,
    duration: String,
    startDate: Date,
    endDate: Date
  },
  status: { 
    type: String, 
    enum: ['draft', 'tenant_signed', 'owner_signed', 'active', 'expired'], 
    default: 'draft' 
  },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  documentFeeAmount: { type: Number, default: 49 },
  paidAt: Date,
  documentUrl: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Agreement', agreementSchema);
