const express = require('express');
const { body } = require('express-validator');

const contactController = require('../controllers/contact.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize, optionalAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/my', protect, asyncHandler(contactController.listMyEnquiries));
router.get('/', protect, authorize('admin'), asyncHandler(contactController.listEnquiries));

router.post(
  '/',
  optionalAuth,
  validate([
    body('name').trim().isLength({ min: 2 }),
    body('email').isEmail().normalizeEmail(),
    body('phone').trim().isLength({ min: 10 }),
    body('subject').trim().isLength({ min: 3 }),
    body('message').trim().isLength({ min: 10 }),
  ]),
  asyncHandler(contactController.createEnquiry),
);

router.put(
  '/:id/reply',
  protect,
  authorize('admin'),
  validate([
    body('adminReply').optional().trim().isLength({ min: 2 }),
    body('responseNotes').optional().trim().isLength({ min: 2 }),
    body('status').optional().isIn(['pending', 'completed']),
  ]),
  asyncHandler(contactController.replyToEnquiry),
);

router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  validate([
    body('status').isIn(['pending', 'completed']),
    body('responseNotes').optional().trim(),
  ]),
  asyncHandler(contactController.updateEnquiryStatus),
);

router.delete('/:id', protect, authorize('admin'), asyncHandler(contactController.deleteEnquiry));

module.exports = router;
