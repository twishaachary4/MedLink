const fs = require('fs');
const { GoogleGenAI, Type } = require('@google/genai');

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_google_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function getModel() {
  return process.env.GEMINI_MODEL || 'gemini-2.5-flash';
}

function fileToInlinePart(filePath, mimeType) {
  const data = fs.readFileSync(filePath).toString('base64');
  return {
    inlineData: {
      data,
      mimeType,
    },
  };
}

/**
 * Verifies if an uploaded certificate looks like a genuine medical degree certificate.
 */
async function verifyDoctorCertificate(filePath, mimeType, doctorName) {
  const ai = getClient();
  if (!ai) {
    return {
      approved: false,
      reason: 'Gemini API key is not configured for certificate verification.',
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: getModel(),
      contents: [
        fileToInlinePart(filePath, mimeType),
        `Inspect this uploaded document. Determine if it appears to be a genuine medical degree certificate (such as MBBS, MD, DO, or equivalent medical qualification) issued by a recognized medical institution, and whether the recipient name plausibly matches "${doctorName}". Return strict JSON.`,
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isMedicalDegree: { type: Type.BOOLEAN },
            nameMatches: { type: Type.BOOLEAN },
            hasIssuingInstitution: { type: Type.BOOLEAN },
            approved: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
          },
          required: ['isMedicalDegree', 'nameMatches', 'hasIssuingInstitution', 'approved', 'reason'],
        },
      },
    });

    return JSON.parse(response.text);
  } catch (err) {
    console.error('Certificate verification error:', err.message);
    return { approved: false, reason: 'Verification failed.' };
  }
}

/**
 * Reads a report PDF and returns { reason, doctorName, date, type } as JSON.
 * Returns null silently on any failure.
 */
async function autofillReportFromPdf(pdfPath) {
  const ai = getClient();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: getModel(),
      contents: [
        fileToInlinePart(pdfPath, 'application/pdf'),
        `Extract the following details from this medical document:
1. reason: a concise one-line reason for the visit or report summary.
2. doctorName: the consulting or ordering doctor's name (without extra credentials if unclear, or empty string if absent).
3. date: the visit or report date in YYYY-MM-DD format (or empty string if absent).
4. type: strictly one of "Lab report", "Prescription", or "Imaging".`,
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reason: { type: Type.STRING },
            doctorName: { type: Type.STRING },
            date: { type: Type.STRING },
            type: { type: Type.STRING },
          },
          required: ['reason', 'doctorName', 'date', 'type'],
        },
      },
    });

    const parsed = JSON.parse(response.text);
    const validTypes = ['Lab report', 'Prescription', 'Imaging'];
    if (!validTypes.includes(parsed.type)) {
      parsed.type = 'Lab report';
    }
    return parsed;
  } catch (err) {
    console.error('Autofill silent fallback:', err.message);
    return null;
  }
}

/**
 * Extracts structured clinical parameters from a shared report PDF.
 */
async function extractClinicalParamsFromPdf(pdfPath) {
  const ai = getClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured. Please enter parameters manually.');
  }

  const response = await ai.models.generateContent({
    model: getModel(),
    contents: [
      fileToInlinePart(pdfPath, 'application/pdf'),
      'Extract any visible patient clinical parameters from this medical report. Leave unknown fields as empty strings.',
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          age: { type: Type.STRING },
          bloodPressure: { type: Type.STRING },
          bloodSugar: { type: Type.STRING },
          heartRate: { type: Type.STRING },
          temperature: { type: Type.STRING },
          oxygenSaturation: { type: Type.STRING },
          symptoms: { type: Type.STRING },
          notes: { type: Type.STRING },
        },
        required: [
          'age',
          'bloodPressure',
          'bloodSugar',
          'heartRate',
          'temperature',
          'oxygenSaturation',
          'symptoms',
          'notes',
        ],
      },
    },
  });

  return JSON.parse(response.text);
}

/**
 * Runs multimodal clinical decision support screening on the shared document + clinical parameters.
 */
async function runMultimodalScreening(filePath, mimeType, clinicalParams) {
  const ai = getClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured in backend/.env. Add a valid Gemini API key to run live AI screening.'
    );
  }

  const prompt = `You are a clinical decision-support AI assistant (NOT a diagnostic tool).
Analyze the attached medical document/image together with these structured clinical parameters:
${JSON.stringify(clinicalParams, null, 2)}

STRICT RULES:
1. NEVER give a definitive diagnosis. NEVER say "the patient has X".
2. Always use cautious, non-diagnostic phrasing such as "possible findings", "suggests", "may indicate", and "requires clinical confirmation".
3. Provide:
   - possibleFindingsSummary: concise non-diagnostic summary.
   - findings: list of possible findings, each with label, description, confidenceLevel ("low" | "medium" | "high"), and confidencePercent (0-100).
   - parameterImpacts: for each relevant clinical parameter provided, state whether it "raised", "lowered", or had "neutral" impact on clinical risk, with a short note.
   - heatmapRegions: 1 to 4 approximate regions of interest on the visual document/image using normalized 0-100 coordinates (x, y, width, height), intensity (0.2 to 0.9), and a short label.
   - disagreementFlag: set hasDisagreement=true if visual/image findings and clinical parameters point in different directions, with an explanation.
   - abstained: set isAbstained=true if overall confidence is low or image quality is poor/non-visual, declining to suggest a specific result and recommending clinician review.`;

  const response = await ai.models.generateContent({
    model: getModel(),
    contents: [fileToInlinePart(filePath, mimeType), prompt],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          possibleFindingsSummary: { type: Type.STRING },
          findings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                description: { type: Type.STRING },
                confidenceLevel: { type: Type.STRING },
                confidencePercent: { type: Type.NUMBER },
              },
              required: ['label', 'description', 'confidenceLevel', 'confidencePercent'],
            },
          },
          parameterImpacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                parameter: { type: Type.STRING },
                value: { type: Type.STRING },
                direction: { type: Type.STRING },
                note: { type: Type.STRING },
              },
              required: ['parameter', 'value', 'direction', 'note'],
            },
          },
          heatmapRegions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                width: { type: Type.NUMBER },
                height: { type: Type.NUMBER },
                intensity: { type: Type.NUMBER },
                label: { type: Type.STRING },
              },
              required: ['x', 'y', 'width', 'height', 'intensity', 'label'],
            },
          },
          disagreementFlag: {
            type: Type.OBJECT,
            properties: {
              hasDisagreement: { type: Type.BOOLEAN },
              explanation: { type: Type.STRING },
            },
            required: ['hasDisagreement', 'explanation'],
          },
          abstained: {
            type: Type.OBJECT,
            properties: {
              isAbstained: { type: Type.BOOLEAN },
              reason: { type: Type.STRING },
            },
            required: ['isAbstained', 'reason'],
          },
        },
        required: [
          'possibleFindingsSummary',
          'findings',
          'parameterImpacts',
          'heatmapRegions',
          'disagreementFlag',
          'abstained',
        ],
      },
    },
  });

  const result = JSON.parse(response.text);
  // Normalize confidence levels safely
  result.findings = (result.findings || []).map((f) => ({
    ...f,
    confidenceLevel: ['low', 'medium', 'high'].includes(f.confidenceLevel)
      ? f.confidenceLevel
      : 'low',
    confidencePercent: Math.max(0, Math.min(100, Number(f.confidencePercent) || 0)),
  }));
  return result;
}

module.exports = {
  verifyDoctorCertificate,
  autofillReportFromPdf,
  extractClinicalParamsFromPdf,
  runMultimodalScreening,
};
