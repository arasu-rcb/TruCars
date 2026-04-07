const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const generateResetToken = require('../utils/generateToken');
const { createToken } = require('../services/token.service');
const { sendMail } = require('../services/email.service');

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  profileImage: user.profileImage || null,
  role: user.role,
  status: user.status,
  isBlocked: user.isBlocked,
  createdAt: user.createdAt,
});

const register = async (req, res) => {
  const { name, fullName, email, password, phone, address } = req.body;
  const resolvedName = name || fullName;

  if (!resolvedName) {
    throw new ApiError(422, 'Name is required');
  }

  const existingUser = await User.findOne({ email, isDeleted: false });
  if (existingUser) {
    throw new ApiError(409, 'A user with this email already exists');
  }

  const user = await User.create({
    name: resolvedName,
    email,
    password,
    phone,
    address,
    role: 'user',
  });

  const token = createToken(user);

  return sendResponse(res, 201, 'User registered successfully', {
    user: sanitizeUser(user),
    token,
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, isDeleted: false }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.isBlocked || user.status !== 'active') {
    throw new ApiError(403, 'Your account is not allowed to sign in');
  }

  if (user.role !== 'user') {
    throw new ApiError(403, 'Use the admin login endpoint for admin accounts');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = createToken(user);

  return sendResponse(res, 200, 'Login successful', {
    user: sanitizeUser(user),
    token,
  });
};

const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, isDeleted: false }).select('+password');

  if (!user || user.role !== 'admin') {
    throw new ApiError(401, 'Invalid admin credentials');
  }

  if (user.isBlocked || user.status !== 'active') {
    throw new ApiError(403, 'This admin account is inactive or blocked');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid admin credentials');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = createToken(user);

  return sendResponse(res, 200, 'Admin login successful', {
    user: sanitizeUser(user),
    token,
  });
};

const logout = async (req, res) =>
  sendResponse(res, 200, 'Logout successful', {
    loggedOut: true,
  });

const me = async (req, res) =>
  sendResponse(res, 200, 'User profile fetched successfully', {
    user: sanitizeUser(req.user),
  });

const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email, isDeleted: false }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new ApiError(404, 'No user found with this email');
  }

  const { rawToken, hashedToken } = generateResetToken();
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 1000 * 60 * 15);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_RESET_URL || 'http://localhost:5173/reset-password'}?token=${rawToken}`;

  const mailResult = await sendMail({
    to: user.email,
    subject: 'TruCars password reset',
    html: `<p>Hello ${user.name},</p><p>Use this link to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 15 minutes.</p>`,
    text: `Hello ${user.name}, reset your password using this link: ${resetUrl}`,
  });

  return sendResponse(res, 200, 'Password reset instructions processed', {
    emailSent: mailResult.sent,
    resetToken: process.env.NODE_ENV === 'production' ? undefined : rawToken,
  });
};

const resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.body.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
    isDeleted: false,
  }).select('+passwordResetToken +passwordResetExpires +password');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or expired');
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const token = createToken(user);

  return sendResponse(res, 200, 'Password reset successful', {
    user: sanitizeUser(user),
    token,
  });
};

const changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(req.body.currentPassword);

  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = req.body.newPassword;
  await user.save();

  return sendResponse(res, 200, 'Password changed successfully');
};

module.exports = {
  register,
  login,
  adminLogin,
  logout,
  me,
  forgotPassword,
  resetPassword,
  changePassword,
  sanitizeUser,
};
