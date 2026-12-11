const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    doctorName: {
      type: String,
      required: true,
      trim: true,
    },
    visitDate: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ['Lab report', 'Prescription', 'Imaging'],
      required: true,
    },
    pdfPath: {
      type: String,
      required: true,
    },
    previewImagePath: {
      type: String,
      default: '',
    },
    originalMimeType: {
      type: String,
      default: 'application/pdf',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
