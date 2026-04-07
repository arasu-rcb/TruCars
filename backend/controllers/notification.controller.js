const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { getPagination, buildPaginationMeta } = require('../services/query.service');

const listNotifications = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {
    recipient: req.user._id,
    isDeleted: false,
  };

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Notifications fetched successfully', {
    notifications,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const markNotificationRead = async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, isDeleted: false },
    { isRead: true },
    { new: true },
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  return sendResponse(res, 200, 'Notification marked as read', { notification });
};

const markAllNotificationsRead = async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isDeleted: false, isRead: false },
    { isRead: true },
  );

  return sendResponse(res, 200, 'All notifications marked as read');
};

module.exports = {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
