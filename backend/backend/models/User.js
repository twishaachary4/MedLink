const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['patient', 'doctor'],
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    passwordChangedAt: {
      type: Date,
      default: Date.now,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    degreeCertificatePath: {
      type: String,
      default: '',
    },
    profilePicture: {
      type: String,
      default: '',
    },
    experienceYears: {
      type: Number,
      default: 6,
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    bio: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
