const express = require('express');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

const router = express.Router();

router.get('/config', (_req, res) => {
  res.json({
    demoMode: process.env.DEMO_MODE === 'true',
  });
});

router.get('/doctors', async (_req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' })
      .select('name department bio experienceYears languages profilePicture')
      .limit(6)
      .lean();
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load doctor profiles.' });
  }
});

router.post('/feedback', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }
    const entry = await Feedback.create({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    res.status(201).json({ message: 'Thank you for your feedback.', id: entry._id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit feedback.' });
  }
});

module.exports = router;
