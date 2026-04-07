const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: ['sell_request', 'review', 'enquiry', 'order', 'system'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    referenceModel: {
      type: String,
      enum: ['SellRequest', 'Review', 'ContactEnquiry', 'Order', 'Car', 'User'],
    },
    referenceId: mongoose.Schema.Types.ObjectId,
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

notificationSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Notification', notificationSchema);
