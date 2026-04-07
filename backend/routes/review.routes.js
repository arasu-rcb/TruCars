const express = require('express');
const { body } = require('express-validator');

const reviewController = require('../controllers/review.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.get('/', asyncHandler(reviewController.listApprovedReviews));
router.get('/admin', protect, authorize('admin'), asyncHandler(reviewController.listAdminReviews));

router.post(
  '/',
  protect,
  upload.single('image'),
  validate([
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').optional().trim().isLength({ min: 5 }),
    body('message').optional().trim().isLength({ min: 5 }),
  ]),
  asyncHandler(reviewController.submitReview),
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('comment').optional().trim().isLength({ min: 5 }),
    body('message').optional().trim().isLength({ min: 5 }),
  ]),
  asyncHandler(reviewController.updateReview),
);

router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  validate([
    body('status').optional().isIn(['pending', 'approved', 'rejected']),
    body('isApproved').optional().isBoolean(),
  ]),
  asyncHandler(reviewController.updateReviewStatus),
);

router.delete('/:id', protect, authorize('admin'), asyncHandler(reviewController.deleteReview));

module.exports = router;
