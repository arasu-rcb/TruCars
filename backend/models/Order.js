const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const paymentBreakdownSchema = new mongoose.Schema(
  {
    baseAmount: { type: Number, min: 0, default: 0 },
    taxAmount: { type: Number, min: 0, default: 0 },
    deliveryCharge: { type: Number, min: 0, default: 0 },
    discountAmount: { type: Number, min: 0, default: 0 },
    totalPayable: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);

const deliveryAddressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    pincode: { type: String, trim: true },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    selectedCar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    deliveryAddress: deliveryAddressSchema,
    deliveryDate: Date,
    specialRequests: { type: String, trim: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'upi', 'netbanking', 'cash', 'placeholder'],
      default: 'placeholder',
    },
    paymentBreakdown: {
      type: paymentBreakdownSchema,
      default: () => ({}),
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'approved', 'cancelled'],
      default: 'pending',
    },
    orderStatus: {
      type: String,
      enum: ['pending', 'approved', 'completed', 'cancelled'],
      default: 'pending',
    },
    totalAmount: {
      type: Number,
      min: 0,
    },
    remarks: String,
    orderDate: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
);

orderSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Order', orderSchema);
