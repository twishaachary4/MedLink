const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { uploadCertificate, handleUploadError } = require('../middleware/upload');
const { verifyDoctorCertificate } = require('../services/geminiService');
const { safeUnlink } = require('../services/pdfService');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET || 'medlink_dev_secret_key_change_in_prod',
    { expiresIn: '7d' }
  );
}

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

router.post(
  '/signup',
  uploadCertificate.single('degreeCertificate'),
  handleUploadError,
  async (req, res) => {
    try {
      const { role, name, email, password, department } = req.body;

      if (!['patient', 'doctor'].includes(role)) {
        safeUnlink(req.file?.path);
        return res.status(400).json({ message: 'Please choose Doctor or Patient.' });
      }
      if (!name?.trim() || !email?.trim() || !password) {
        safeUnlink(req.file?.path);
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }
      if (password.length > 6 || password.length < 1) {
        safeUnlink(req.file?.path);
        return res
          .status(400)
          .json({ message: 'Password must be between 1 and 6 characters.' });
      }

      const existing = await User.findOne({ email: email.trim().toLowerCase() });
      if (existing) {
        safeUnlink(req.file?.path);
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      let certPath = '';
      if (role === 'doctor') {
        if (!department?.trim()) {
          safeUnlink(req.file?.path);
          return res.status(400).json({ message: 'Department is required for doctors.' });
        }
        if (!req.file) {
          return res
            .status(400)
            .json({ message: 'Degree certificate (JPG, PNG, WEBP, or PDF) is required.' });
        }

        const isDemoMode = process.env.DEMO_MODE === 'true';
        if (!isDemoMode) {
          const check = await verifyDoctorCertificate(
            req.file.path,
            req.file.mimetype,
            name.trim()
          );
          if (!check.approved) {
            safeUnlink(req.file.path);
            return res.status(403).json({
              message: 'Registration denied',
              detail: check.reason || 'Certificate could not be verified.',
            });
          }
        }
        certPath = `/uploads/certificates/${req.file.filename}`;
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        role,
        name: name.trim(),
        username: role === 'doctor' ? name.trim().toLowerCase().replace(/\s+/g, '.') : '',
        email: email.trim().toLowerCase(),
        passwordHash,
        passwordChangedAt: new Date(),
        department: role === 'doctor' ? department.trim() : '',
        degreeCertificatePath: certPath,
      });

      const token = signToken(user);
      res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
      safeUnlink(req.file?.path);
      console.error('Signup error:', err);
      res.status(500).json({ message: 'Failed to create account.' });
    }
  }
);

router.post('/login', async (req, res) => {
  try {
    const { role, identifier, password } = req.body;
    if (!['patient', 'doctor'].includes(role)) {
      return res.status(400).json({ message: 'Please choose Doctor or Patient.' });
    }
    if (!identifier?.trim() || !password) {
      return res.status(400).json({ message: 'Name/email and password are required.' });
    }
    if (password.length > 6) {
      return res
        .status(400)
        .json({ message: 'Password must be a maximum of 6 characters.' });
    }

    const cleanId = identifier.trim();
    const user = await User.findOne({
      role,
      $or: [{ email: cleanId.toLowerCase() }, { name: cleanId }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed.' });
  }
});

module.exports = router;
