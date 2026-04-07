const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const imageSchema = new mongoose.Schema(
  {
    url: String,
    publicId: String,
  },
  { _id: false },
);

const carSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number },
    price: { type: Number, required: true, min: 0 },
    images: [imageSchema],
    specifications: {
      engine: String,
      color: String,
      bodyType: String,
      ownership: String,
      registrationNumber: String,
      insuranceValidTill: Date,
    },
    mileage: { type: Number, min: 0 },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'],
    },
    seats: { type: Number, min: 1 },
    transmission: {
      type: String,
      enum: ['Manual', 'Automatic', 'CVT', 'AMT'],
    },
    location: { type: String, trim: true },
    description: { type: String, trim: true },
    availability: {
      type: String,
      enum: ['available', 'reserved', 'sold', 'out_of_stock'],
      default: 'available',
    },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'low_stock', 'sold_out'],
      default: 'in_stock',
    },
    isFeatured: { type: Boolean, default: false },
    isLatest: { type: Boolean, default: true },
    isSold: { type: Boolean, default: false },
    sourceType: {
      type: String,
      enum: ['admin', 'sell_request'],
      default: 'admin',
    },
    sourceSellRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SellRequest',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
);

carSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Car', carSchema);
