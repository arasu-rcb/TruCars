const express = require('express');
const { body } = require('express-validator');

const brandController = require('../controllers/brand.controller');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.get('/', asyncHandler(brandController.listBrands));

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('logo'),
  validate([body('name').trim().notEmpty()]),
  asyncHandler(brandController.createBrand),
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  upload.single('logo'),
  validate([body('name').optional().trim().notEmpty()]),
  asyncHandler(brandController.updateBrand),
);

router.delete('/:id', protect, authorize('admin'), asyncHandler(brandController.deleteBrand));

module.exports = router;
