require('dotenv').config();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');
const connectDB = require('./config/db');
const User = require('./models/User');
const Report = require('./models/Report');

const SAMPLE_DIR = path.join(__dirname, 'sample-data');
const REPORTS_DIR = path.join(__dirname, 'uploads', 'reports');

async function generateSamplePng(filename, svgContent) {
  fs.mkdirSync(SAMPLE_DIR, { recursive: true });
  const outPath = path.join(SAMPLE_DIR, filename);
  await sharp(Buffer.from(svgContent)).png().toFile(outPath);
  return outPath;
}

async function createPdfFromSamplePng(pngPath, destPrefix) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const pngBuffer = fs.readFileSync(pngPath);
  const previewImagePath = path.join(REPORTS_DIR, `${destPrefix}-preview.png`);
  fs.writeFileSync(previewImagePath, pngBuffer);

  const pdfDoc = await PDFDocument.create();
  const embedded = await pdfDoc.embedPng(pngBuffer);
  const { width, height } = embedded.scale(1);
  const page = pdfDoc.addPage([width, height]);
  page.drawImage(embedded, { x: 0, y: 0, width, height });

  const pdfPath = path.join(REPORTS_DIR, `${destPrefix}.pdf`);
  fs.writeFileSync(pdfPath, await pdfDoc.save());
  return { pdfPath, previewImagePath };
}

async function seedDatabase(force = false) {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !force) {
    return;
  }

  console.log('Seeding MedLink database with demo accounts and sample reports...');

  if (force) {
    await User.deleteMany({
      email: {
        $in: [
          'doctor@demo.com',
          'patient@demo.com',
          'ananya.nair@medlink.demo',
          'marcus.vance@medlink.demo',
        ],
      },
    });
  }

  const docHash = await bcrypt.hash('doc123', 10);
  const patHash = await bcrypt.hash('pat123', 10);

  const demoDoctor = await User.findOneAndUpdate(
    { email: 'doctor@demo.com' },
    {
      role: 'doctor',
      name: 'Dr. Demo Sharma',
      username: 'dr.demo.sharma',
      email: 'doctor@demo.com',
      passwordHash: docHash,
      passwordChangedAt: new Date(),
      department: 'Radiology',
      experienceYears: 12,
      languages: ['English', 'Hindi'],
      bio: 'Senior Radiologist focused on thoracic imaging, explainable AI screening, and structured clinical correlation.',
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: 'ananya.nair@medlink.demo' },
    {
      role: 'doctor',
      name: 'Dr. Ananya Nair',
      username: 'dr.ananya.nair',
      email: 'ananya.nair@medlink.demo',
      passwordHash: docHash,
      passwordChangedAt: new Date(),
      department: 'Internal Medicine',
      experienceYears: 9,
      languages: ['English', 'Malayalam', 'Hindi'],
      bio: 'Internal medicine specialist reviewing metabolic panels, preventive screenings, and chronic care trends.',
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: 'marcus.vance@medlink.demo' },
    {
      role: 'doctor',
      name: 'Dr. Marcus Vance',
      username: 'dr.marcus.vance',
      email: 'marcus.vance@medlink.demo',
      passwordHash: docHash,
      passwordChangedAt: new Date(),
      department: 'Cardiology',
      experienceYears: 14,
      languages: ['English'],
      bio: 'Preventive cardiologist integrating vital trends, lipid profiles, and non-invasive imaging.',
    },
    { upsert: true, new: true }
  );

  const demoPatient = await User.findOneAndUpdate(
    { email: 'patient@demo.com' },
    {
      role: 'patient',
      name: 'Demo Patient',
      email: 'patient@demo.com',
      passwordHash: patHash,
      passwordChangedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  const existingReports = await Report.countDocuments({ patientId: demoPatient._id });
  if (existingReports === 0) {
    // 1. Sample Chest X-Ray Imaging
    const xraySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#0d1318"/>
      <text x="28" y="40" fill="#A7B7C6" font-family="Arial" font-size="18" font-weight="bold">MEDLINK SAMPLE IMAGING — CHEST X-RAY (PA)</text>
      <text x="28" y="66" fill="#8E9E83" font-family="Arial" font-size="13">Patient: Demo Patient | Date: 2026-12-01 | Ref: Dr. Demo Sharma</text>
      <ellipse cx="300" cy="310" rx="115" ry="175" fill="#1e2a33" stroke="#5E7892" stroke-width="2"/>
      <ellipse cx="500" cy="310" rx="115" ry="175" fill="#1e2a33" stroke="#5E7892" stroke-width="2"/>
      <rect x="385" y="130" width="30" height="340" rx="12" fill="#3a4b59"/>
      <ellipse cx="475" cy="370" rx="45" ry="38" fill="#5E7892" opacity="0.45"/>
      <text x="430" y="375" fill="#F3EFDF" font-family="Arial" font-size="12">Right lower zone opacity</text>
      <text x="28" y="565" fill="#A7B7C6" font-family="Arial" font-size="12">Sample prototype radiograph for clinical decision-support demonstration only.</text>
    </svg>`;
    const xrayPng = await generateSamplePng('sample-chest-xray.png', xraySvg);
    const xrayFiles = await createPdfFromSamplePng(xrayPng, 'seed-xray');

    // 2. Sample Lab Report
    const labSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#FAF8F1"/>
      <rect x="0" y="0" width="800" height="72" fill="#5E7892"/>
      <text x="36" y="44" fill="#F3EFDF" font-family="Arial" font-size="22" font-weight="bold">METABOLIC &amp; CBC LAB REPORT</text>
      <text x="36" y="110" fill="#1A232C" font-family="Arial" font-size="15">Patient: Demo Patient   |   Ordering Clinician: Dr. Ananya Nair   |   Date: 2026-11-18</text>
      <line x1="36" y1="130" x2="764" y2="130" stroke="#A7B7C6" stroke-width="1.5"/>
      <text x="40" y="170" fill="#5E7892" font-family="Arial" font-size="14" font-weight="bold">TEST PARAMETER</text>
      <text x="360" y="170" fill="#5E7892" font-family="Arial" font-size="14" font-weight="bold">RESULT</text>
      <text x="540" y="170" fill="#5E7892" font-family="Arial" font-size="14" font-weight="bold">REFERENCE RANGE</text>
      <text x="40" y="215" fill="#1A232C" font-family="Arial" font-size="14">Fasting Blood Glucose</text>
      <text x="360" y="215" fill="#1A232C" font-family="Arial" font-size="14" font-weight="bold">114 mg/dL (Borderline)</text>
      <text x="540" y="215" fill="#5E7892" font-family="Arial" font-size="14">70 - 99 mg/dL</text>
      <text x="40" y="255" fill="#1A232C" font-family="Arial" font-size="14">WBC Count</text>
      <text x="360" y="255" fill="#1A232C" font-family="Arial" font-size="14" font-weight="bold">11.2 x10^3/uL</text>
      <text x="540" y="255" fill="#5E7892" font-family="Arial" font-size="14">4.0 - 11.0 x10^3/uL</text>
      <text x="40" y="295" fill="#1A232C" font-family="Arial" font-size="14">Hemoglobin</text>
      <text x="360" y="295" fill="#1A232C" font-family="Arial" font-size="14">13.8 g/dL</text>
      <text x="540" y="295" fill="#5E7892" font-family="Arial" font-size="14">13.0 - 17.0 g/dL</text>
      <text x="40" y="335" fill="#1A232C" font-family="Arial" font-size="14">LDL Cholesterol</text>
      <text x="360" y="335" fill="#1A232C" font-family="Arial" font-size="14">128 mg/dL</text>
      <text x="540" y="335" fill="#5E7892" font-family="Arial" font-size="14">&lt; 100 mg/dL</text>
      <rect x="36" y="420" width="728" height="90" rx="8" fill="#F3EFDF" stroke="#BDCFAA" stroke-width="1.5"/>
      <text x="54" y="455" fill="#1A232C" font-family="Arial" font-size="14" font-weight="bold">Clinical Note:</text>
      <text x="54" y="482" fill="#1A232C" font-family="Arial" font-size="13">Mildly elevated fasting glucose and WBC count. Suggests clinical correlation.</text>
    </svg>`;
    const labPng = await generateSamplePng('sample-lab-report.png', labSvg);
    const labFiles = await createPdfFromSamplePng(labPng, 'seed-lab');

    // 3. Sample Prescription
    const rxSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#FAF8F1"/>
      <rect x="0" y="0" width="800" height="72" fill="#8E9E83"/>
      <text x="36" y="44" fill="#FAF8F1" font-family="Arial" font-size="22" font-weight="bold">OUTPATIENT PRESCRIPTION</text>
      <text x="36" y="110" fill="#1A232C" font-family="Arial" font-size="15">Patient: Demo Patient   |   Clinician: Dr. Marcus Vance   |   Date: 2026-10-29</text>
      <line x1="36" y1="130" x2="764" y2="130" stroke="#A7B7C6" stroke-width="1.5"/>
      <text x="40" y="180" fill="#5E7892" font-family="Arial" font-size="24" font-weight="bold">Rx</text>
      <text x="40" y="225" fill="#1A232C" font-family="Arial" font-size="16" font-weight="bold">1. Amlodipine 5 mg — 1 tablet orally once daily (morning)</text>
      <text x="64" y="252" fill="#5E7892" font-family="Arial" font-size="13">For blood pressure management; monitor home BP log.</text>
      <text x="40" y="310" fill="#1A232C" font-family="Arial" font-size="16" font-weight="bold">2. Lifestyle &amp; Hydration Guidance</text>
      <text x="64" y="337" fill="#5E7892" font-family="Arial" font-size="13">Low-sodium diet, 30 min daily walk, follow up in 4 weeks.</text>
      <text x="40" y="520" fill="#8E9E83" font-family="Arial" font-size="13">Signed: Dr. Marcus Vance, Dept. of Cardiology (Sample Prototype Document)</text>
    </svg>`;
    const rxPng = await generateSamplePng('sample-prescription.png', rxSvg);
    const rxFiles = await createPdfFromSamplePng(rxPng, 'seed-rx');

    await Report.insertMany([
      {
        patientId: demoPatient._id,
        reason: 'Persistent cough & mild chest discomfort',
        doctorName: demoDoctor.name,
        visitDate: new Date('2026-12-01'),
        type: 'Imaging',
        pdfPath: xrayFiles.pdfPath,
        previewImagePath: xrayFiles.previewImagePath,
        originalMimeType: 'image/png',
      },
      {
        patientId: demoPatient._id,
        reason: 'Routine fasting metabolic & CBC panel',
        doctorName: 'Dr. Ananya Nair',
        visitDate: new Date('2026-11-18'),
        type: 'Lab report',
        pdfPath: labFiles.pdfPath,
        previewImagePath: labFiles.previewImagePath,
        originalMimeType: 'image/png',
      },
      {
        patientId: demoPatient._id,
        reason: 'Blood pressure follow-up prescription',
        doctorName: 'Dr. Marcus Vance',
        visitDate: new Date('2026-10-29'),
        type: 'Prescription',
        pdfPath: rxFiles.pdfPath,
        previewImagePath: rxFiles.previewImagePath,
        originalMimeType: 'image/png',
      },
    ]);
  }

  console.log('Database seeded successfully.');
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase(true))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = seedDatabase;
