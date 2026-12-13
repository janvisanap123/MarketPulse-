const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notificationService');

const listNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.listUserNotifications(req.user._id, req.query);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id);
  res.status(200).json({
    status: 'success',
    message: 'Notification marked as read.',
    data: { notification },
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id);
  res.status(200).json({
    status: 'success',
    message: 'All notifications marked as read.',
    data: result,
  });
});

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
};
