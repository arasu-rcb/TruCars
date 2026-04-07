const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const imageSchema = new mongoose.Schema(
  {
    url: String,
    publicId: String,
  },
  { _id: false },
);

const sellerDetailsSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    address: String,
  },
  { _id: false },
);

const sellRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sellerDetails: sellerDetailsSchema,
    brand: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'],
    },
    transmission: {
      type: String,
      enum: ['Manual', 'Automatic', 'CVT', 'AMT'],
    },
    price: { type: Number, required: true, min: 0 },
    kilometersDriven: { type: Number, min: 0 },
    location: { type: String, required: true },
    description: String,
    images: [imageSchema],
    rcDetails: String,
    insuranceDetails: String,
    carCondition: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'needs_work'],
      default: 'good',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminRemarks: String,
    approvedCar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: Date,
  },
  { timestamps: true },
);

sellRequestSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('SellRequest', sellRequestSchema);
