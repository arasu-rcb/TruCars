const express = require('express');
const { body } = require('express-validator');
const CarModel = require('../models/CarModel');
const Brand = require('../models/Brand');
const asyncHandler = require('../middleware/async.middleware');
const validate = require('../middleware/validate.middleware');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Get all brands
router.get('/brands', asyncHandler(async (req, res) => {
  try {
    const storedBrands = await Brand.find({ isDeleted: false, isActive: true }).sort({ sortOrder: 1, name: 1 }).select('name');
    const brands = storedBrands.length
      ? storedBrands.map((brand) => brand.name)
      : await CarModel.distinct('brand');
    res.json({
      success: true,
      message: 'Brands retrieved successfully',
      data: { brands },
      error: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null,
      error: error.message
    });
  }
}));

// Get years by brand
router.get('/years/:brand', asyncHandler(async (req, res) => {
  try {
    const years = await CarModel.distinct('year', { brand: req.params.brand });
    res.json({
      success: true,
      message: 'Years retrieved successfully',
      data: { years: years.sort((a, b) => b - a) }, // Sort descending
      error: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null,
      error: error.message
    });
  }
}));

// Get models by brand and year
router.get('/models/:brand/:year', asyncHandler(async (req, res) => {
  try {
    const models = await CarModel.distinct('model', {
      brand: req.params.brand,
      year: parseInt(req.params.year)
    });
    res.json({
      success: true,
      message: 'Models retrieved successfully',
      data: { models },
      error: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null,
      error: error.message
    });
  }
}));

// Get variants by brand, year, and model
router.get('/variants/:brand/:year/:model', asyncHandler(async (req, res) => {
  try {
    const variants = await CarModel.distinct('variant', {
      brand: req.params.brand,
      year: parseInt(req.params.year),
      model: req.params.model
    });
    res.json({
      success: true,
      message: 'Variants retrieved successfully',
      data: { variants },
      error: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null,
      error: error.message
    });
  }
}));

// Get all car models (admin only)
router.get('/', asyncHandler(async (req, res) => {
  try {
    const models = await CarModel.find().sort({ brand: 1, year: -1, model: 1 });
    res.json({
      success: true,
      message: 'Car models retrieved successfully',
      data: { models },
      error: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null,
      error: error.message
    });
  }
}));

router.post(
  '/',
  protect,
  authorize('admin'),
  validate([
    body('brand').trim().notEmpty(),
    body('model').trim().notEmpty(),
    body('year').isInt({ min: 1900, max: 2100 }),
  ]),
  asyncHandler(async (req, res) => {
    const modelEntry = await CarModel.create({
      brand: req.body.brand,
      model: req.body.model,
      year: Number(req.body.year),
      variant: req.body.variant,
      fuelType: req.body.fuelType,
      transmission: req.body.transmission,
      bodyType: req.body.bodyType,
    });

    res.status(201).json({
      success: true,
      message: 'Car model created successfully',
      data: { model: modelEntry },
      error: null,
    });
  }),
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    body('brand').optional().trim().notEmpty(),
    body('model').optional().trim().notEmpty(),
    body('year').optional().isInt({ min: 1900, max: 2100 }),
  ]),
  asyncHandler(async (req, res) => {
    const updates = {
      brand: req.body.brand,
      model: req.body.model,
      year: req.body.year !== undefined ? Number(req.body.year) : undefined,
      variant: req.body.variant,
      fuelType: req.body.fuelType,
      transmission: req.body.transmission,
      bodyType: req.body.bodyType,
    };

    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    const modelEntry = await CarModel.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!modelEntry) {
      return res.status(404).json({
        success: false,
        message: 'Car model not found',
        data: null,
        error: 'NOT_FOUND',
      });
    }

    res.json({
      success: true,
      message: 'Car model updated successfully',
      data: { model: modelEntry },
      error: null,
    });
  }),
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const modelEntry = await CarModel.findByIdAndDelete(req.params.id);

    if (!modelEntry) {
      return res.status(404).json({
        success: false,
        message: 'Car model not found',
        data: null,
        error: 'NOT_FOUND',
      });
    }

    res.json({
      success: true,
      message: 'Car model deleted successfully',
      data: null,
      error: null,
    });
  }),
);

module.exports = router;
