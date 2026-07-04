// controllers/notificationController.js
const Notification = require('../models/Notification');

exports.getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('relatedId', 'title listing') // For application/listing context
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      user: req.user.id,
      isRead: false
    });

    res.json({
      notifications,
      unreadCount,
      success: true
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      success: false
    });
  }
};

exports.markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found',
        success: false
      });
    }

    res.json({
      notification,
      success: true
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      success: false
    });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, isRead: false },
      { isRead: true }
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({
      message: 'Server error',
      success: false
    });
  }
};