const express = require('express');
const { body } = require('express-validator');

const carController = require('../controllers/car.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize, optionalAuth } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.get('/', optionalAuth, asyncHandler(carController.listCars));
router.get('/:id', asyncHandler(carController.getCarById));
router.get('/:id/ownership', protect, asyncHandler(carController.checkOwnership));

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.array('images', 8),
  validate([
    body('brand').trim().notEmpty(),
    body('model').trim().notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('year').optional().isInt({ min: 1900, max: 2100 }),
  ]),
  asyncHandler(carController.createCar),
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  upload.array('images', 8),
  validate([
    body('brand').optional().trim().notEmpty(),
    body('model').optional().trim().notEmpty(),
    body('price').optional().isFloat({ min: 0 }),
  ]),
  asyncHandler(carController.updateCar),
);

router.delete('/:id', protect, authorize('admin'), asyncHandler(carController.deleteCar));

module.exports = router;
