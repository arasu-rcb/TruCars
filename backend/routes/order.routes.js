const express = require('express');
const { body } = require('express-validator');

const orderController = require('../controllers/order.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.post(
  '/',
  protect,
  validate([
    body('selectedCarId').optional().isMongoId(),
    body('selectedCar').optional().isMongoId(),
    body('address').optional().trim().notEmpty(),
    body('streetAddress').optional().trim().notEmpty(),
    body('city').optional().trim().notEmpty(),
    body('pincode').optional().trim().notEmpty(),
    body('userName').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('phone').optional().trim().notEmpty(),
    body('deliveryDate').optional().isISO8601(),
    body('specialRequests').optional().trim(),
    body('paymentMethod').optional().isIn(['card', 'upi', 'netbanking', 'cash', 'placeholder']),
    body('paymentStatus').optional().isIn(['pending', 'paid', 'failed', 'refunded', 'completed']),
    body('totalAmount').optional().isFloat({ min: 0 }),
    body('paymentBreakdown.baseAmount').optional().isFloat({ min: 0 }),
    body('paymentBreakdown.taxAmount').optional().isFloat({ min: 0 }),
    body('paymentBreakdown.deliveryCharge').optional().isFloat({ min: 0 }),
    body('paymentBreakdown.discountAmount').optional().isFloat({ min: 0 }),
    body('paymentBreakdown.totalPayable').optional().isFloat({ min: 0 }),
    body().custom((value) => {
      if (!value.address && !value.streetAddress) {
        throw new Error('Address is required');
      }

      return true;
    }),
  ]),
  asyncHandler(orderController.createOrder),
);

router.get('/my', protect, asyncHandler(orderController.listMyOrders));
router.get('/', protect, authorize('admin'), asyncHandler(orderController.listOrders));

router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  validate([
    body('orderStatus').isIn(['pending', 'approved', 'completed', 'cancelled']),
    body('paymentStatus').optional().isIn(['pending', 'paid', 'failed', 'refunded']),
  ]),
  asyncHandler(orderController.updateOrderStatus),
);

module.exports = router;
