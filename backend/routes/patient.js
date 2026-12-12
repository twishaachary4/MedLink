const express = require('express');
const fs = require('fs');
const path = require('path');
const Report = require('../models/Report');
const Share = require('../models/Share');
const User = require('../models/User');
const InboxMessage = require('../models/InboxMessage');
const { authMiddleware, requireRole } = require('../middleware/auth');
const { uploadReportFiles, handleUploadError } = require('../middleware/upload');
const { convertFilesToPdf, safeUnlink } = require('../services/pdfService');
const { autofillReportFromPdf } = require('../services/geminiService');

const router = express.Router();
router.use(authMiddleware, requireRole('patient'));

const REPORTS_DIR = path.join(__dirname, '..', 'uploads', 'reports');

router.get('/reports', async (req, res) => {
  try {
    const query = { patientId: req.user._id };
    if (req.query.doctorName) {
      query.doctorName = req.query.doctorName;
    }
    const reports = await Report.find(query).sort({ visitDate: -1, createdAt: -1 }).lean();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load reports.' });
  }
});

router.post(
  '/reports/autofill',
  uploadReportFiles.array('files', 10),
  handleUploadError,
  async (req, res) => {
    let tempPdfPath = '';
    let tempPreviewPath = '';
    try {
      if (!req.files || req.files.length === 0) {
        return res.json({ fields: null });
      }
      const converted = await convertFilesToPdf(
        req.files,
        path.join(REPORTS_DIR, 'temp-autofill')
      );
      tempPdfPath = converted.pdfPath;
      tempPreviewPath = converted.previewImagePath;

      const fields = await autofillReportFromPdf(tempPdfPath);
      res.json({ fields });
    } catch {
      res.json({ fields: null });
    } finally {
      safeUnlink(tempPdfPath);
      safeUnlink(tempPreviewPath);
    }
  }
);

router.post(
  '/reports',
  uploadReportFiles.array('files', 15),
  handleUploadError,
  async (req, res) => {
    try {
      const { reason, doctorName, visitDate, type } = req.body;
      if (!reason?.trim() || !doctorName?.trim() || !visitDate || !type) {
        (req.files || []).forEach((f) => safeUnlink(f.path));
        return res.status(400).json({
          message: 'Reason, doctor name, date, and report type are required.',
        });
      }
      if (!['Lab report', 'Prescription', 'Imaging'].includes(type)) {
        (req.files || []).forEach((f) => safeUnlink(f.path));
        return res.status(400).json({ message: 'Invalid report type.' });
      }
      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ message: 'Please upload a file or capture at least one photo.' });
      }

      const { pdfPath, previewImagePath, originalMimeType } = await convertFilesToPdf(
        req.files,
        REPORTS_DIR
      );

      const report = await Report.create({
        patientId: req.user._id,
        reason: reason.trim(),
        doctorName: doctorName.trim(),
        visitDate: new Date(visitDate),
        type,
        pdfPath,
        previewImagePath,
        originalMimeType,
      });

      res.status(201).json(report);
    } catch (err) {
      (req.files || []).forEach((f) => safeUnlink(f.path));
      console.error('Create report error:', err);
      res.status(500).json({ message: 'Failed to save report.' });
    }
  }
);

router.put('/reports/:id', async (req, res) => {
  try {
    const { reason, doctorName, visitDate, type } = req.body;
    const report = await Report.findOne({
      _id: req.params.id,
      patientId: req.user._id,
    });
    if (!report) return res.status(404).json({ message: 'Report not found.' });

    if (reason?.trim()) report.reason = reason.trim();
    if (doctorName?.trim()) report.doctorName = doctorName.trim();
    if (visitDate) report.visitDate = new Date(visitDate);
    if (['Lab report', 'Prescription', 'Imaging'].includes(type)) {
      report.type = type;
    }

    await report.save();
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update report.' });
  }
});

router.delete('/reports/:id', async (req, res) => {
  try {
    const report = await Report.findOneAndDelete({
      _id: req.params.id,
      patientId: req.user._id,
    });
    if (!report) return res.status(404).json({ message: 'Report not found.' });

    safeUnlink(report.pdfPath);
    safeUnlink(report.previewImagePath);
    await Share.updateMany(
      { reportId: report._id, status: 'active' },
      { status: 'closed', reportId: null, closedAt: new Date() }
    );

    res.json({ message: 'Report deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete report.' });
  }
});

router.get('/reports/:id/pdf', async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      patientId: req.user._id,
    });
    if (!report || !fs.existsSync(report.pdfPath)) {
      return res.status(404).json({ message: 'PDF file not found.' });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="report.pdf"');
    fs.createReadStream(report.pdfPath).pipe(res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to stream PDF.' });
  }
});

router.get('/doctors-visited', async (req, res) => {
  try {
    const aggregated = await Report.aggregate([
      { $match: { patientId: req.user._id } },
      {
        $group: {
          _id: '$doctorName',
          visitCount: { $sum: 1 },
          lastVisitDate: { $max: '$visitDate' },
        },
      },
      { $sort: { lastVisitDate: -1 } },
    ]);

    res.json(
      aggregated.map((item) => ({
        doctorName: item._id,
        visitCount: item.visitCount,
        lastVisitDate: item.lastVisitDate,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Failed to load visited doctors.' });
  }
});

router.get('/doctors/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = { role: 'doctor' };
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { department: { $regex: q, $options: 'i' } },
      ];
    }
    const doctors = await User.find(filter)
      .select('name email department profilePicture')
      .limit(20)
      .lean();
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: 'Failed to search doctors.' });
  }
});

router.post('/share', async (req, res) => {
  try {
    const { doctorId, reportIds, expiresInDays = 7 } = req.body;
    if (!doctorId || !Array.isArray(reportIds) || reportIds.length === 0) {
      return res
        .status(400)
        .json({ message: 'Please select a doctor and at least one report.' });
    }

    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) return res.status(404).json({ message: 'Selected doctor not found.' });

    const reports = await Report.find({
      _id: { $in: reportIds },
      patientId: req.user._id,
    });
    if (reports.length === 0) {
      return res.status(404).json({ message: 'No matching reports found.' });
    }

    const days = Math.max(1, Math.min(30, Number(expiresInDays) || 7));
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const createdShares = await Share.insertMany(
      reports.map((report) => ({
        patientId: req.user._id,
        patientName: req.user.name,
        doctorId: doctor._id,
        reportId: report._id,
        reportTitle: `${report.type}: ${report.reason}`,
        reason: report.reason,
        reportType: report.type,
        status: 'active',
        expiresAt,
      }))
    );

    res.status(201).json({
      message: `Shared ${createdShares.length} report(s) with ${doctor.name}.`,
      shares: createdShares,
    });
  } catch (err) {
    console.error('Share error:', err);
    res.status(500).json({ message: 'Failed to share reports.' });
  }
});

router.get('/inbox', async (req, res) => {
  try {
    const messages = await InboxMessage.find({ patientId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load inbox.' });
  }
});

router.delete('/inbox/:id', async (req, res) => {
  try {
    const deleted = await InboxMessage.findOneAndDelete({
      _id: req.params.id,
      patientId: req.user._id,
    });
    if (!deleted) return res.status(404).json({ message: 'Message not found.' });
    res.json({ message: 'Message deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete message.' });
  }
});

module.exports = router;
