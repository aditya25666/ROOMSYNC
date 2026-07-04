const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback-jwt-secret-123', {
    expiresIn: '30d'
  });
};

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  activityType: user.activityType,
  organization: user.organization,
  isVerified: user.isVerified,
  subscriptionPlan: user.subscriptionPlan,
  subscriptionName: user.subscriptionName,
  subscriptionExpiresAt: user.subscriptionExpiresAt,
  listingLimit: user.listingLimit,
  pdfFee: user.pdfFee,
  planBadge: user.planBadge,
  priorityDisplay: user.priorityDisplay,
  rating: user.rating,
  ratingCount: user.ratingCount
});

// SIGNUP with validation
exports.signup = async (req, res) => {
  try {
    const { name, email, phone, password, age, gender, activityType, organization } = req.body;

    // Required field validation
    if (!name || !email || !phone || !password || !age || !gender || !activityType) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    // Activity type specific validation
    if (activityType === 'student' && !organization) {
      return res.status(400).json({ error: 'College name required for students' });
    }
    if (activityType === 'professional' && !organization) {
      return res.status(400).json({ error: 'Company name required for professionals' });
    }

    // Age validation
    if (age < 18) {
      return res.status(400).json({ error: 'Must be 18 or older' });
    }

    // Check existing user
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Email or phone already registered' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password,
      age,
      gender,
      activityType,
      organization
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: serializeUser(user)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
