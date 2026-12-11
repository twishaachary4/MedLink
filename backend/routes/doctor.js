const express = require('express');
const fs = require('fs');
const Share = require('../models/Share');
const Report = require('../models/Report');
const AiScreening = require('../models/AiScreening');
const InboxMessage = require('../models/InboxMessage');
const AuditLog = require('../models/AuditLog');
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
  extractClinicalParamsFromPdf,
  runMultimodalScreening,
} = require('../services/geminiService');

const router = express.Router();
router.use(authMiddleware, requireRole('doctor'));

async function logAudit(user, action, targetId, details = '') {
  await AuditLog.create({
    userId: user._id,
    userName: user.name,
    role: user.role,
    action,
    targetType: 'Case',
    targetId: String(targetId),
    details,
    timestamp: new Date(),
  });
}

async function getActiveShareWithReport(shareId, doctorId) {
  const share = await Share.findOne({
    _id: shareId,
    doctorId,
    status: 'active',
    expiresAt: { $gt: new Date() },
  });
  if (!share || !share.reportId) return null;

  const report = await Report.findById(share.reportId);
  if (!report) return null;
  return { share, report };
}

router.get('/home', async (req, res) => {
  try {
    const shares = await Share.find({ doctorId: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    const cases = shares.map((s) => {
      if (s.status === 'replied') {
        return {
          _id: s._id,
          patientName: s.patientName,
          reason: s.reason,
          status: s.status,
          replyText: s.replyText,
          repliedAt: s.repliedAt,
        };
      }
      return {
        _id: s._id,
        patientName: s.patientName,
        reason: s.reason,
        status: s.status,
        closedAt: s.closedAt,
      };
    });

    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load doctor home cases.' });
  }
});

router.get('/patients', async (req, res) => {
  try {
    const activeShares = await Share.find({
      doctorId: req.user._id,
      status: 'active',
      expiresAt: { $gt: new Date() },
      reportId: { $ne: null },
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json(activeShares);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load active patient shares.' });
  }
});

router.get('/shares/:shareId/pdf', async (req, res) => {
  try {
    const found = await getActiveShareWithReport(req.params.shareId, req.user._id);
    if (!found || !fs.existsSync(found.report.pdfPath)) {
      return res
        .status(404)
        .json({ message: 'Report is no longer accessible or has expired.' });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="shared-report.pdf"');
    fs.createReadStream(found.report.pdfPath).pipe(res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to open shared PDF.' });
  }
});

router.get('/shares/:shareId/preview', async (req, res) => {
  try {
    const found = await getActiveShareWithReport(req.params.shareId, req.user._id);
    if (!found) {
      return res.status(404).json({ message: 'Report access has ended.' });
    }
    const { report } = found;
    if (!report.previewImagePath || !fs.existsSync(report.previewImagePath)) {
      return res.status(404).json({ message: 'No image preview available.' });
    }
    res.setHeader('Content-Type', 'image/png');
    fs.createReadStream(report.previewImagePath).pipe(res);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load preview image.' });
  }
});

router.post('/shares/:shareId/reply', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ message: 'Reply message is required.' });
    }

    const share = await Share.findOne({
      _id: req.params.shareId,
      doctorId: req.user._id,
      status: 'active',
    });
    if (!share) {
      return res.status(404).json({ message: 'Active shared case not found.' });
    }

    await InboxMessage.create({
      patientId: share.patientId,
      doctorId: req.user._id,
      doctorName: req.user.name,
      shareId: share._id,
      reason: share.reason,
      message: message.trim(),
    });

    share.status = 'replied';
    share.replyText = message.trim();
    share.repliedAt = new Date();
    share.reportId = null; // Revoke report access immediately
    await share.save();

    await logAudit(
      req.user,
      'DIRECT_REPLY_SENT',
      share._id,
      `Replied to ${share.patientName} and revoked report access`
    );

    res.json({ message: 'Reply sent to patient inbox. Report access removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reply.' });
  }
});

router.post('/screening/extract/:shareId', async (req, res) => {
  try {
    const found = await getActiveShareWithReport(req.params.shareId, req.user._id);
    if (!found) {
      return res.status(404).json({ message: 'Active shared report not found.' });
    }

    const params = await extractClinicalParamsFromPdf(found.report.pdfPath);
    res.json(params);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Extraction failed.' });
  }
});

router.post('/screening/run/:shareId', async (req, res) => {
  try {
    const found = await getActiveShareWithReport(req.params.shareId, req.user._id);
    if (!found) {
      return res.status(404).json({ message: 'Active shared report not found.' });
    }

    const { share, report } = found;
    const clinicalParams = req.body.clinicalParams || {};

    const hasPreview =
      report.previewImagePath && fs.existsSync(report.previewImagePath);
    const analysisFilePath = hasPreview ? report.previewImagePath : report.pdfPath;
    const analysisMime = hasPreview ? 'image/png' : 'application/pdf';

    const aiOutput = await runMultimodalScreening(
      analysisFilePath,
      analysisMime,
      clinicalParams
    );

    const screening = await AiScreening.create({
      shareId: share._id,
      doctorId: req.user._id,
      patientId: share.patientId,
      patientName: share.patientName,
      reason: share.reason,
      clinicalParams,
      possibleFindingsSummary: aiOutput.possibleFindingsSummary,
      findings: aiOutput.findings,
      parameterImpacts: aiOutput.parameterImpacts,
      heatmapRegions: aiOutput.heatmapRegions,
      disagreementFlag: aiOutput.disagreementFlag,
      abstained: aiOutput.abstained,
      previewImageUrl: hasPreview ? `/api/doctor/shares/${share._id}/preview` : '',
      reviewStatus: 'pending',
    });

    await logAudit(
      req.user,
      'AI_SCREENING_RUN',
      screening._id,
      `Ran multimodal AI screening for ${share.patientName}`
    );

    res.status(201).json(screening);
  } catch (err) {
    console.error('AI screening error:', err);
    res.status(400).json({ message: err.message || 'AI screening failed.' });
  }
});

router.get('/audit-trail', async (req, res) => {
  try {
    const auditLogs = await AuditLog.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();
    res.json({ auditLogs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load audit trail.' });
  }
});

router.get('/review-queue', async (req, res) => {
  try {
    const screenings = await AiScreening.find({
      doctorId: req.user._id,
      caseClosed: false,
    })
      .sort({ createdAt: -1 })
      .lean();

    const auditLogs = await AuditLog.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();

    res.json({ screenings, auditLogs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load review queue.' });
  }
});

router.post('/review/:screeningId', async (req, res) => {
  try {
    const { decision, doctorNotes, editedSummary } = req.body;
    if (!['accepted', 'edited', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be accepted, edited, or rejected.' });
    }

    const screening = await AiScreening.findOne({
      _id: req.params.screeningId,
      doctorId: req.user._id,
    });
    if (!screening) return res.status(404).json({ message: 'Screening record not found.' });

    screening.reviewStatus = decision;
    screening.doctorNotes = doctorNotes || '';
    if (decision === 'edited' && editedSummary?.trim()) {
      screening.editedSummary = editedSummary.trim();
    }
    screening.reviewedAt = new Date();
    await screening.save();

    await logAudit(
      req.user,
      `REVIEW_${decision.toUpperCase()}`,
      screening._id,
      `Doctor marked AI screening ${decision} for ${screening.patientName}`
    );

    res.json(screening);
  } catch (err) {
    res.status(500).json({ message: 'Failed to save review decision.' });
  }
});

router.post('/review/:screeningId/reply', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ message: 'Reply message is required.' });
    }

    const screening = await AiScreening.findOne({
      _id: req.params.screeningId,
      doctorId: req.user._id,
    });
    if (!screening) return res.status(404).json({ message: 'Screening record not found.' });

    const reviewedSummary =
      screening.reviewStatus === 'edited' && screening.editedSummary
        ? screening.editedSummary
        : screening.reviewStatus === 'rejected'
          ? 'Clinician reviewed and declined AI screening suggestion.'
          : screening.possibleFindingsSummary;

    await InboxMessage.create({
      patientId: screening.patientId,
      doctorId: req.user._id,
      doctorName: req.user.name,
      shareId: screening.shareId,
      reason: screening.reason,
      message: message.trim(),
      reviewedResultSummary: reviewedSummary,
    });

    screening.caseClosed = true;
    await screening.save();

    await Share.findByIdAndUpdate(screening.shareId, {
      status: 'replied',
      replyText: message.trim(),
      repliedAt: new Date(),
      reportId: null, // Revoke report access immediately
    });

    await logAudit(
      req.user,
      'REVIEW_REPLIED_AND_CLOSED',
      screening._id,
      `Sent reviewed reply to ${screening.patientName} and revoked report access`
    );

    res.json({ message: 'Reply sent to patient inbox. Report access removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send reviewed reply.' });
  }
});

router.post('/review/:screeningId/done', async (req, res) => {
  try {
    const screening = await AiScreening.findOne({
      _id: req.params.screeningId,
      doctorId: req.user._id,
    });
    if (!screening) return res.status(404).json({ message: 'Screening record not found.' });

    screening.caseClosed = true;
    await screening.save();

    await Share.findByIdAndUpdate(screening.shareId, {
      status: 'closed',
      closedAt: new Date(),
      reportId: null, // Revoke report access immediately
    });

    await logAudit(
      req.user,
      'CASE_CLOSED_DONE',
      screening._id,
      `Closed case for ${screening.patientName} without reply; report access removed`
    );

    res.json({ message: 'Case closed and report access removed.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to close case.' });
  }
});

module.exports = router;
