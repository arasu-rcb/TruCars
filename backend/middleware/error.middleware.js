const ApiError = require('../utils/ApiError');

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource identifier',
      data: null,
      error: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate value found',
      data: null,
      error: error.keyValue,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error: error.errors || error.stack || null,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
