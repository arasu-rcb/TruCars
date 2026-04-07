const express = require('express');
const { body } = require('express-validator');

const userController = require('../controllers/user.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload, buildFilePayload } = require('../config/cloudinary');

const router = express.Router();

router.get('/', protect, authorize('admin'), asyncHandler(userController.listUsers));

router.put(
  '/profile',
  protect,
  upload.single('profileImage'),
  (req, res, next) => {
    if (req.file) req.filePayload = buildFilePayload(req.file);
    next();
  },
  validate([
    body('name').optional().trim().isLength({ min: 2 }),
    body('phone').optional().trim().isLength({ min: 10 }),
    body('address').optional().trim().isLength({ min: 3 }),
  ]),
  asyncHandler(userController.updateProfile),
);

router.get('/:id', protect, authorize('admin'), asyncHandler(userController.getUserById));

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    body('name').optional().trim().isLength({ min: 2 }),
    body('role').optional().isIn(['user', 'admin']),
    body('status').optional().isIn(['active', 'inactive']),
    body('isBlocked').optional().isBoolean(),
  ]),
  asyncHandler(userController.adminUpdateUser),
);

router.patch(
  '/:id/block',
  protect,
  authorize('admin'),
  validate([body('isBlocked').isBoolean()]),
  asyncHandler(userController.blockUser),
);

router.patch(
  '/:id/reset-password',
  protect,
  authorize('admin'),
  validate([body('newPassword').isLength({ min: 8 })]),
  asyncHandler(userController.resetUserPassword),
);

router.delete('/:id', protect, authorize('admin'), asyncHandler(userController.softDeleteUser));

module.exports = router;
