const mongoose = require('mongoose');

const aiScreeningSchema = new mongoose.Schema(
  {
    shareId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Share',
      required: true,
      index: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    clinicalParams: {
      age: { type: String, default: '' },
      bloodPressure: { type: String, default: '' },
      bloodSugar: { type: String, default: '' },
      heartRate: { type: String, default: '' },
      temperature: { type: String, default: '' },
      oxygenSaturation: { type: String, default: '' },
      symptoms: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    possibleFindingsSummary: {
      type: String,
      default: '',
    },
    findings: [
      {
        label: String,
        description: String,
        confidenceLevel: {
          type: String,
          enum: ['low', 'medium', 'high'],
        },
        confidencePercent: Number,
      },
    ],
    parameterImpacts: [
      {
        parameter: String,
        value: String,
        direction: {
          type: String,
          enum: ['raised', 'lowered', 'neutral'],
        },
        note: String,
      },
    ],
    heatmapRegions: [
      {
        x: Number,
        y: Number,
        width: Number,
        height: Number,
        intensity: Number,
        label: String,
      },
    ],
    disagreementFlag: {
      hasDisagreement: { type: Boolean, default: false },
      explanation: { type: String, default: '' },
    },
    abstained: {
      isAbstained: { type: Boolean, default: false },
      reason: { type: String, default: '' },
    },
    previewImageUrl: {
      type: String,
      default: '',
    },
    reviewStatus: {
      type: String,
      enum: ['pending', 'accepted', 'edited', 'rejected'],
      default: 'pending',
    },
    doctorNotes: {
      type: String,
      default: '',
    },
    editedSummary: {
      type: String,
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    caseClosed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AiScreening', aiScreeningSchema);
