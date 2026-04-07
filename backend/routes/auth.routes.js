const express = require('express');
const { body } = require('express-validator');

const authController = require('../controllers/auth.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post(
  '/register',
  validate([
    body('name').optional().trim().isLength({ min: 2 }),
    body('fullName').optional().trim().isLength({ min: 2 }),
    body('email').isEmail().normalizeEmail(),
    body('phone').optional().trim().isLength({ min: 10 }),
    body('password').isLength({ min: 8 }),
  ]),
  asyncHandler(authController.register),
);

router.post(
  '/login',
  validate([
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ]),
  asyncHandler(authController.login),
);

router.post(
  '/admin/login',
  validate([
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ]),
  asyncHandler(authController.adminLogin),
);

router.post('/logout', protect, asyncHandler(authController.logout));
router.get('/me', protect, asyncHandler(authController.me));

router.post(
  '/forgot-password',
  validate([body('email').isEmail().normalizeEmail()]),
  asyncHandler(authController.forgotPassword),
);

router.post(
  '/reset-password',
  validate([
    body('token').notEmpty(),
    body('password').isLength({ min: 8 }),
  ]),
  asyncHandler(authController.resetPassword),
);

router.post(
  '/change-password',
  protect,
  validate([
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }),
  ]),
  asyncHandler(authController.changePassword),
);

module.exports = router;
