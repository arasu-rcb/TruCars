const User = require('../models/User');
const Order = require('../models/Order');
const SellRequest = require('../models/SellRequest');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const pick = require('../utils/pick');
const { sanitizeUser } = require('./auth.controller');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { createAdminLog } = require('../services/admin-log.service');

const listUsers = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { phone: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const enrichedUsers = await Promise.all(
    users.map(async (user) => {
      const [carsBought, carsSold] = await Promise.all([
        Order.countDocuments({ user: user._id, isDeleted: false, orderStatus: { $in: ['approved', 'completed'] } }),
        SellRequest.countDocuments({ user: user._id, isDeleted: false, status: 'approved' }),
      ]);

      return {
        ...sanitizeUser(user),
        carsBought,
        carsSold,
      };
    }),
  );

  return sendResponse(res, 200, 'Users fetched successfully', {
    users: enrichedUsers,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const getUserById = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false }).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return sendResponse(res, 200, 'User fetched successfully', {
    user: sanitizeUser(user),
  });
};

const updateProfile = async (req, res) => {
  const updates = pick(req.body, ['name', 'phone', 'address']);

  if (req.file) {
    updates.profileImage = req.filePayload;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');

  return sendResponse(res, 200, 'Profile updated successfully', {
    user: sanitizeUser(user),
  });
};

const adminUpdateUser = async (req, res) => {
  const updates = pick(req.body, ['name', 'phone', 'address', 'role', 'status', 'isBlocked']);

  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    updates,
    { new: true },
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'user_updated',
    entityType: 'User',
    entityId: user._id,
    metadata: updates,
  });

  return sendResponse(res, 200, 'User updated successfully', {
    user: sanitizeUser(user),
  });
};

const blockUser = async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isBlocked: req.body.isBlocked, status: req.body.isBlocked ? 'inactive' : 'active' },
    { new: true },
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: req.body.isBlocked ? 'user_blocked' : 'user_unblocked',
    entityType: 'User',
    entityId: user._id,
  });

  return sendResponse(res, 200, `User ${req.body.isBlocked ? 'blocked' : 'unblocked'} successfully`, {
    user: sanitizeUser(user),
  });
};

const softDeleteUser = async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'user_deleted',
    entityType: 'User',
    entityId: user._id,
  });

  return sendResponse(res, 200, 'User deleted successfully');
};

const resetUserPassword = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false }).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  user.password = req.body.newPassword;
  await user.save();

  await createAdminLog({
    adminId: req.user._id,
    action: 'user_password_reset',
    entityType: 'User',
    entityId: user._id,
  });

  return sendResponse(res, 200, 'User password reset successfully');
};

module.exports = {
  listUsers,
  getUserById,
  updateProfile,
  adminUpdateUser,
  blockUser,
  softDeleteUser,
  resetUserPassword,
};
