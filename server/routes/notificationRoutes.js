// routes/notificationRoutes.js
const express = require('express');
const router = express.Router();

// 👇 CHANGE THIS - use your existing auth middleware path
const { protect } = require('../middleware/auth');  // 👈 FIXED: auth.js not authMiddleware.js

const {
  getUserNotifications,
  markNotificationAsRead,
  markAllAsRead
} = require('../controllers/notificationController');

router.use(protect);  // 👈 Apply auth to ALL routes

router.get('/', getUserNotifications);
router.patch('/:id/read', markNotificationAsRead);
router.patch('/read-all', markAllAsRead);

module.exports = router;