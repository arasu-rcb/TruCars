const express = require('express');

const dashboardController = require('../controllers/dashboard.controller');
const asyncHandler = require('../middleware/async.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/dashboard', protect, authorize('admin'), asyncHandler(dashboardController.getDashboardStats));

module.exports = router;
