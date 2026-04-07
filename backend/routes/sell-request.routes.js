const express = require('express');
const { body } = require('express-validator');

const sellRequestController = require('../controllers/sell-request.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.get('/my', protect, asyncHandler(sellRequestController.listMySellRequests));

router.get('/', protect, authorize('admin'), asyncHandler(sellRequestController.listSellRequests));

router.post(
  '/',
  protect,
  upload.array('images', 8),
  validate([
    body('brand').trim().notEmpty(),
    body('model').trim().notEmpty(),
    body('year').isInt({ min: 1900, max: 2100 }),
    body('price').isFloat({ min: 0 }),
    body('location').optional().trim(),
  ]),
  asyncHandler(sellRequestController.createSellRequest),
);

router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  validate([
    body('status').isIn(['pending', 'approved', 'rejected']),
    body('adminRemarks').optional().trim(),
    body('remarks').optional().trim(),
  ]),
  asyncHandler(sellRequestController.updateSellRequestStatus),
);

router.delete('/:id', protect, asyncHandler(sellRequestController.deleteSellRequest));

module.exports = router;
