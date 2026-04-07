const express = require('express');
const RTO = require('../models/RTO');

const router = express.Router();

// Get all states
router.get('/states', async (req, res) => {
  try {
    const states = await RTO.distinct('state');
    res.json({
      success: true,
      message: 'States retrieved successfully',
      data: { states },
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
});

// Get districts by state
router.get('/districts/:state', async (req, res) => {
  try {
    const districts = await RTO.distinct('district', { state: req.params.state });
    res.json({
      success: true,
      message: 'Districts retrieved successfully',
      data: { districts },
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
});

// Get RTO by district
router.get('/rto/:district', async (req, res) => {
  try {
    const rto = await RTO.findOne({ district: req.params.district });
    if (!rto) {
      return res.status(404).json({
        success: false,
        message: 'RTO not found',
        data: null,
        error: null
      });
    }

    res.json({
      success: true,
      message: 'RTO retrieved successfully',
      data: { rto },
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
});

// Get all RTO data (admin only)
router.get('/', async (req, res) => {
  try {
    const rtoData = await RTO.find().sort({ state: 1, district: 1 });
    res.json({
      success: true,
      message: 'RTO data retrieved successfully',
      data: { rtoData },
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
});

module.exports = router;