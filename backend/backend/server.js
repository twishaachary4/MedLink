require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const seedDatabase = require('./seed');

const publicRoutes = require('./routes/public');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const patientRoutes = require('./routes/patient');
const doctorRoutes = require('./routes/doctor');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads for avatars/public assets (reports remain protected via authenticated API routes)
app.use('/uploads/avatars', express.static(path.join(__dirname, 'uploads', 'avatars')));

app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/doctor', doctorRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', demoMode: process.env.DEMO_MODE === 'true' });
});

connectDB()
  .then(async () => {
    await seedDatabase(false);
    app.listen(PORT, () => {
      console.log(`MedLink backend running on http://localhost:${PORT}`);
      console.log(`DEMO_MODE=${process.env.DEMO_MODE === 'true'}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
