const express = require('express');

const notificationController = require('../controllers/notification.controller');
const asyncHandler = require('../middleware/async.middleware');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, asyncHandler(notificationController.listNotifications));
router.patch('/read-all', protect, asyncHandler(notificationController.markAllNotificationsRead));
router.patch('/:id/read', protect, asyncHandler(notificationController.markNotificationRead));

module.exports = router;
