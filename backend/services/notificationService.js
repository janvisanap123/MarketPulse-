const Notification = require('../models/Notification');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { buildPagination } = require('../utils/queryHelpers');
const { emitToUser } = require('./socketService');

const createNotification = async ({
  user,
  type,
  title,
  message,
  relatedModel = null,
  relatedId = null,
}) => {
  if (!user) {
    return null;
  }

  const notification = await Notification.create({
    user,
    type,
    title,
    message,
    relatedModel,
    relatedId,
  });

  emitToUser(user, 'notification:new', notification);
  return notification;
};

const notifyUsers = async (userIds, payload) => {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map((id) => String(id)))];
  if (uniqueIds.length === 0) {
    return [];
  }

  const docs = await Notification.insertMany(
    uniqueIds.map((userId) => ({
      user: userId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      relatedModel: payload.relatedModel || null,
      relatedId: payload.relatedId || null,
    }))
  );

  docs.forEach((doc) => {
    emitToUser(doc.user, 'notification:new', doc);
  });

  return docs;
};

const notifyRoles = async (roles, payload) => {
  const users = await User.find({
    role: { $in: roles },
    isActive: true,
  }).select('_id');

  return notifyUsers(
    users.map((u) => u._id),
    payload
  );
};

const listUserNotifications = async (userId, query = {}) => {
  const { page, limit, skip } = buildPagination(query, 50);
  const filter = { user: userId };

  if (query.unreadOnly === 'true') {
    filter.isRead = false;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (String(notification.user) !== String(userId)) {
    throw new AppError('You do not have permission to update this notification.', 403);
  }

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
  }

  return notification;
};

const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { user: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );

  return { updatedCount: result.modifiedCount || 0 };
};

module.exports = {
  createNotification,
  notifyUsers,
  notifyRoles,
  listUserNotifications,
  markAsRead,
  markAllAsRead,
};
