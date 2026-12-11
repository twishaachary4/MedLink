const express = require('express');
const bcrypt = require('bcryptjs');
const path = require('path');
const User = require('../models/User');
const Report = require('../models/Report');
const Share = require('../models/Share');
const InboxMessage = require('../models/InboxMessage');
const AiScreening = require('../models/AiScreening');
const { authMiddleware } = require('../middleware/auth');
const { uploadAvatar, handleUploadError } = require('../middleware/upload');
const { safeUnlink } = require('../services/pdfService');

const router = express.Router();
router.use(authMiddleware);

function sanitizeUser(user) {
  return {
    id: user._id,
    role: user.role,
    name: user.name,
    username: user.username,
    email: user.email,
    theme: user.theme,
    department: user.department,
    profilePicture: user.profilePicture,
    passwordChangedAt: user.passwordChangedAt,
    bio: user.bio,
    experienceYears: user.experienceYears,
  };
}

router.get('/', (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.put('/', async (req, res) => {
  try {
    const { name, email, username, department, bio } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (email && email.trim().toLowerCase() !== user.email) {
      const exists = await User.findOne({ email: email.trim().toLowerCase() });
      if (exists) return res.status(409).json({ message: 'Email already in use.' });
      user.email = email.trim().toLowerCase();
    }
    if (name?.trim()) user.name = name.trim();
    if (user.role === 'doctor') {
      if (username !== undefined) user.username = username.trim();
      if (department?.trim()) user.department = department.trim();
      if (bio !== undefined) user.bio = bio.trim();
    }

    await user.save();
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

router.put('/theme', async (req, res) => {
  try {
    const { theme } = req.body;
    if (!['light', 'dark'].includes(theme)) {
      return res.status(400).json({ message: 'Invalid theme.' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { theme },
      { new: true }
    );
    res.json({ theme: user.theme });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save theme preference.' });
  }
});

router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new passwords are required.' });
    }
    if (newPassword.length > 6 || newPassword.length < 1) {
      return res
        .status(400)
        .json({ message: 'Password must be between 1 and 6 characters.' });
    }

    const user = await User.findById(req.user._id);
    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({
      message: 'Password updated.',
      passwordChangedAt: user.passwordChangedAt,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update password.' });
  }
});

router.post(
  '/avatar',
  uploadAvatar.single('avatar'),
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please select an image file.' });
      }
      if (req.file.mimetype === 'application/pdf') {
        safeUnlink(req.file.path);
        return res.status(400).json({ message: 'Profile picture must be an image.' });
      }

      const user = await User.findById(req.user._id);
      if (user.profilePicture && user.profilePicture.startsWith('/uploads/avatars/')) {
        const oldFile = path.join(__dirname, '..', user.profilePicture);
        safeUnlink(oldFile);
      }

      user.profilePicture = `/uploads/avatars/${req.file.filename}`;
      await user.save();
      res.json({ profilePicture: user.profilePicture, user: sanitizeUser(user) });
    } catch (err) {
      res.status(500).json({ message: 'Failed to upload profile picture.' });
    }
  }
);

router.delete('/', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required to delete your account.' });
    }

    const user = await User.findById(req.user._id);
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Incorrect password.' });
    }

    if (user.role === 'patient') {
      const reports = await Report.find({ patientId: user._id });
      for (const r of reports) {
        safeUnlink(r.pdfPath);
        safeUnlink(r.previewImagePath);
      }
      await Report.deleteMany({ patientId: user._id });
      await Share.deleteMany({ patientId: user._id });
      await InboxMessage.deleteMany({ patientId: user._id });
      await AiScreening.deleteMany({ patientId: user._id });
    } else {
      await Share.deleteMany({ doctorId: user._id });
      await AiScreening.deleteMany({ doctorId: user._id });
      if (user.degreeCertificatePath) {
        safeUnlink(path.join(__dirname, '..', user.degreeCertificatePath));
      }
    }

    if (user.profilePicture && user.profilePicture.startsWith('/uploads/avatars/')) {
      safeUnlink(path.join(__dirname, '..', user.profilePicture));
    }

    await User.findByIdAndDelete(user._id);
    res.json({ message: 'Account and associated records deleted.' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ message: 'Failed to delete account.' });
  }
});

module.exports = router;
