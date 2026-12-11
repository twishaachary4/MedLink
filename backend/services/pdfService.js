const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

/**
 * Converts one or more uploaded files (images or a single PDF) into a stored PDF.
 * Also saves a PNG preview image if the source was an image, for heatmap rendering.
 */
async function convertFilesToPdf(files, outputDir) {
  if (!files || files.length === 0) {
    throw new Error('At least one file is required.');
  }

  fs.mkdirSync(outputDir, { recursive: true });
  const baseName = `report-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const targetPdfPath = path.join(outputDir, `${baseName}.pdf`);

  // If a single PDF was uploaded, keep it as-is
  if (files.length === 1 && files[0].mimetype === 'application/pdf') {
    fs.copyFileSync(files[0].path, targetPdfPath);
    safeUnlink(files[0].path);
    return {
      pdfPath: targetPdfPath,
      previewImagePath: '',
      originalMimeType: 'application/pdf',
    };
  }

  // Otherwise combine image(s) into a single multi-page PDF
  const pdfDoc = await PDFDocument.create();
  let previewImagePath = '';

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file.mimetype === 'application/pdf') {
      const existingBytes = fs.readFileSync(file.path);
      const existingPdf = await PDFDocument.load(existingBytes);
      const copiedPages = await pdfDoc.copyPages(
        existingPdf,
        existingPdf.getPageIndices()
      );
      copiedPages.forEach((p) => pdfDoc.addPage(p));
      safeUnlink(file.path);
      continue;
    }

    // Normalize any JPG/PNG/WEBP into PNG buffer via sharp
    const pngBuffer = await sharp(file.path).rotate().png().toBuffer();

    if (i === 0 && !previewImagePath) {
      previewImagePath = path.join(outputDir, `${baseName}-preview.png`);
      fs.writeFileSync(previewImagePath, pngBuffer);
    }

    const embeddedImg = await pdfDoc.embedPng(pngBuffer);
    const { width, height } = embeddedImg.scale(1);
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width,
      height,
    });

    safeUnlink(file.path);
  }

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(targetPdfPath, pdfBytes);

  return {
    pdfPath: targetPdfPath,
    previewImagePath,
    originalMimeType: files[0].mimetype,
  };
}

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Ignore cleanup errors
  }
}

module.exports = { convertFilesToPdf, safeUnlink };
