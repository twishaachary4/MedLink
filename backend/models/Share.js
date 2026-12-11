const mongoose = require('mongoose');

const shareSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      default: null,
    },
    reportTitle: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    reportType: {
      type: String,
      enum: ['Lab report', 'Prescription', 'Imaging'],
      default: 'Imaging',
    },
    status: {
      type: String,
      enum: ['active', 'replied', 'closed'],
      default: 'active',
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    replyText: {
      type: String,
      default: '',
    },
    repliedAt: {
      type: Date,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Share', shareSchema);
