const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/apiResponse');
const { buildFilePayload } = require('../config/cloudinary');
const { getPagination, buildPaginationMeta } = require('../services/query.service');
const { notifyAdmins } = require('../services/notification.service');
const { createAdminLog } = require('../services/admin-log.service');

const submitReview = async (req, res) => {
  const comment = req.body.comment || req.body.message;

  if (!comment) {
    throw new ApiError(422, 'Review comment is required');
  }

  const review = await Review.create({
    user: req.user._id,
    userName: req.user.name,
    rating: req.body.rating,
    comment,
    image: req.file ? buildFilePayload(req.file) : null,
  });

  await notifyAdmins({
    type: 'review',
    title: 'New review pending approval',
    message: `${req.user.name} submitted a review`,
    referenceModel: 'Review',
    referenceId: review._id,
  });

  return sendResponse(res, 201, 'Review submitted successfully', {
    testimonial: review,
    review,
  });
};

const listApprovedReviews = async (req, res) => {
  const reviews = await Review.find({
    status: 'approved',
    isDeleted: false,
  }).sort({ createdAt: -1 });

  return sendResponse(res, 200, 'Approved reviews fetched successfully', {
    testimonials: reviews,
    reviews,
  });
};

const listAdminReviews = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.status) filter.status = req.query.status;

  const [reviews, total] = await Promise.all([
    Review.find(filter).populate('user approvedBy', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Reviews fetched successfully', {
    testimonials: reviews,
    reviews,
    pagination: buildPaginationMeta({ page, limit, total }),
  });
};

const updateReview = async (req, res) => {
  const updates = {};

  if (req.body.rating !== undefined) updates.rating = req.body.rating;
  if (req.body.comment || req.body.message) updates.comment = req.body.comment || req.body.message;

  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    updates,
    { new: true },
  );

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  return sendResponse(res, 200, 'Review updated successfully', {
    testimonial: review,
    review,
  });
};

const updateReviewStatus = async (req, res) => {
  const status = req.body.status || (req.body.isApproved === true ? 'approved' : 'rejected');

  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { status, approvedBy: req.user._id },
    { new: true },
  );

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  await createAdminLog({
    adminId: req.user._id,
    action: 'review_status_updated',
    entityType: 'Review',
    entityId: review._id,
    metadata: { status },
  });

  return sendResponse(res, 200, 'Review status updated successfully', {
    testimonial: review,
    review,
  });
};

const deleteReview = async (req, res) => {
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  return sendResponse(res, 200, 'Review deleted successfully');
};

module.exports = {
  submitReview,
  listApprovedReviews,
  listAdminReviews,
  updateReview,
  updateReviewStatus,
  deleteReview,
};
