const Agreement = require('../models/Agreement');
const Payment = require('../models/Payment');
const User = require('../models/User');

const PLANS = {
  single_listing: {
    id: 'single_listing',
    name: 'Single Listing',
    amount: 199,
    currency: 'INR',
    type: 'subscription_plan',
    listingLimit: 1,
    pdfFee: 49,
    badge: 'special',
    priorityDisplay: false,
    durationDays: null,
    description: 'Post one paid listing with a special user badge.'
  },
  monthly_10: {
    id: 'monthly_10',
    name: 'Monthly Subscription',
    amount: 349,
    currency: 'INR',
    type: 'subscription_plan',
    listingLimit: 10,
    pdfFee: 49,
    badge: 'special',
    priorityDisplay: false,
    durationDays: 30,
    description: '10 listings for one month with Rs 49 PDF charge.'
  },
  half_yearly_35: {
    id: 'half_yearly_35',
    name: 'Half Yearly Subscription',
    amount: 1499,
    currency: 'INR',
    type: 'subscription_plan',
    listingLimit: 35,
    pdfFee: 49,
    badge: 'special',
    priorityDisplay: false,
    durationDays: 183,
    description: '35 listings for six months with Rs 49 PDF charge.'
  },
  yearly_60: {
    id: 'yearly_60',
    name: 'Yearly Subscription',
    amount: 2499,
    currency: 'INR',
    type: 'subscription_plan',
    listingLimit: 60,
    pdfFee: 49,
    badge: 'special',
    priorityDisplay: false,
    durationDays: 365,
    description: '60 listings for one year with Rs 49 PDF charge.'
  },
  pro_yearly: {
    id: 'pro_yearly',
    name: 'Pro Yearly',
    amount: 3499,
    currency: 'INR',
    type: 'subscription_plan',
    listingLimit: 60,
    pdfFee: 9,
    badge: 'pro',
    priorityDisplay: true,
    durationDays: 365,
    description: 'Priority website display, Pro badge, 60 listings, and Rs 9 PDF charge.'
  },
  agreement_document: {
    id: 'agreement_document',
    name: 'Rental agreement PDF',
    amount: 49,
    currency: 'INR',
    type: 'agreement_document'
  }
};

const isPlanActive = (user) => {
  if (!user || user.subscriptionPlan === 'free') return false;
  return !user.subscriptionExpiresAt || user.subscriptionExpiresAt > new Date();
};

const getUserPdfFee = (user) => {
  return isPlanActive(user) ? user.pdfFee || 49 : 49;
};

const createMockPayment = (payload) => {
  return Payment.create({
    ...payload,
    status: 'paid',
    provider: 'mock',
    providerPaymentId: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  });
};

exports.getPlans = async (req, res) => {
  res.json({
    success: true,
    plans: Object.values(PLANS).filter(plan => plan.type === 'subscription_plan')
  });
};

exports.purchasePlan = async (req, res) => {
  try {
    const plan = PLANS[req.body.planId];
    if (!plan || plan.type !== 'subscription_plan') {
      return res.status(400).json({ success: false, error: 'Invalid upgrade plan' });
    }

    const expiresAt = plan.durationDays ? new Date() : null;
    if (expiresAt) {
      expiresAt.setDate(expiresAt.getDate() + plan.durationDays);
    }

    const payment = await createMockPayment({
      user: req.user.id,
      type: plan.type,
      amount: plan.amount,
      currency: plan.currency,
      metadata: { planId: plan.id }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        subscriptionPlan: plan.id,
        subscriptionName: plan.name,
        subscriptionExpiresAt: expiresAt,
        planPurchasedAt: new Date(),
        listingLimit: plan.listingLimit,
        pdfFee: plan.pdfFee,
        planBadge: plan.badge,
        priorityDisplay: plan.priorityDisplay,
        isVerified: true,
        verificationStatus: 'verified',
        verificationPaidAt: new Date()
      },
      { new: true }
    ).select('-password');

    res.json({ success: true, user, payment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.payAgreement = async (req, res) => {
  try {
    const agreement = await Agreement.findById(req.params.id);
    if (!agreement) {
      return res.status(404).json({ success: false, error: 'Agreement not found' });
    }

    const isTenant = agreement.tenant.toString() === req.user.id;
    const isOwner = agreement.owner.toString() === req.user.id;
    if (!isTenant && !isOwner) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (agreement.paymentStatus === 'paid') {
      return res.json({ success: true, agreement, payment: null });
    }

    const user = await User.findById(req.user.id);
    const amount = getUserPdfFee(user);
    const plan = PLANS.agreement_document;
    const payment = await createMockPayment({
      user: req.user.id,
      agreement: agreement._id,
      type: plan.type,
      amount,
      currency: plan.currency,
      metadata: { planId: plan.id, subscriptionPlan: user?.subscriptionPlan || 'free' }
    });

    agreement.paymentStatus = 'paid';
    agreement.documentFeeAmount = amount;
    agreement.paidAt = new Date();
    await agreement.save();

    res.json({ success: true, agreement, payment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
