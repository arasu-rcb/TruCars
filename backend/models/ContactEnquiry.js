const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const contactEnquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String, required: true },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    mailSent: {
      type: Boolean,
      default: false,
    },
    responseNotes: String,
    completedAt: Date,
  },
  { timestamps: true },
);

contactEnquirySchema.plugin(softDeletePlugin);

module.exports = mongoose.model('ContactEnquiry', contactEnquirySchema);
