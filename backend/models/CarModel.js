const mongoose = require('mongoose');

const carModelSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    variant: {
      type: String,
      trim: true,
    },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'],
    },
    transmission: {
      type: String,
      enum: ['Manual', 'Automatic', 'CVT', 'AMT'],
    },
    bodyType: {
      type: String,
      enum: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Wagon', 'Truck', 'Van', 'Car'],
    },
  },
  { timestamps: true },
);

carModelSchema.index({ brand: 1, year: 1, model: 1, variant: 1 }, { unique: true });

module.exports = mongoose.model('CarModel', carModelSchema);
