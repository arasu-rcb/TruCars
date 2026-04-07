const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const getTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization || '';

  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  return null;
};

const optionalAuth = async (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded.id,
      isDeleted: false,
    }).select('+password');

    if (user && !user.isBlocked && user.status !== 'inactive') {
      req.user = user;
    }
  } catch (error) {
    req.user = null;
  }

  return next();
};

const protect = async (req, res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    return next(new ApiError(401, 'Authentication token is required'));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  const user = await User.findOne({
    _id: decoded.id,
    isDeleted: false,
  }).select('+password');

  if (!user) {
    return next(new ApiError(401, 'User not found for this token'));
  }

  if (user.isBlocked || user.status === 'inactive') {
    return next(new ApiError(403, 'This account is not allowed to access the platform'));
  }

  req.user = user;
  return next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication is required'));
  }

  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }

  return next();
};

module.exports = {
  optionalAuth,
  protect,
  authorize,
};
