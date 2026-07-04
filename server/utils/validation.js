const { body, validationResult } = require('express-validator');

// Listing validation
exports.validateListing = [
  body('title').notEmpty().withMessage('Title is required'),
  body('rent').isNumeric().withMessage('Rent must be a number'),
  body('totalSlots').isNumeric().withMessage('Total slots must be a number'),
  body('location.city').notEmpty().withMessage('City is required'),
  body('stayType').isIn(['short', 'long']).withMessage('Invalid stay type'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: errors.array()
      });
    }
    next();
  }
];

// User signup validation
exports.validateSignup = [
  body('name').notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('phone').isMobilePhone().withMessage('Valid phone required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  body('age').isInt({ min: 18 }).withMessage('Must be 18+'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: errors.array()
      });
    }
    next();
  }
];