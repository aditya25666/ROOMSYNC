const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && 
        req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Return 401 if no token
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized, no token provided'
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET || 'fallback-super-secret-jwt-key-2024'
    );

    // Get user from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'User not found with this token'
      });
    }

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Not authorized, token failed'
    });
  }
};

// Optional: Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.activityType)) {
      return res.status(403).json({
        success: false,
        error: `Role ${req.user.activityType} is not authorized`
      });
    }
    next();
  };
};