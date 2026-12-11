import { useRef, useState } from 'react';
import { Sparkles, Camera, Upload, X, Trash2 } from 'lucide-react';
import { apiFetch } from '../services/api';

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
];
const MAX_SIZE = 10 * 1024 * 1024;

export default function AddDocumentModal({ open, onClose, onSaved }) {
  const [reason, setReason] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState('Lab report');
  const [files, setFiles] = useState([]);
  const [autofillNotice, setAutofillNotice] = useState('');
  const [autofilling, setAutofilling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Camera state
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  if (!open) return null;

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const validateAndAddFiles = (incoming) => {
    setError('');
    const valid = [];
    for (const f of incoming) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        setError('Unsupported file type. Only JPG, PNG, WEBP, and PDF are accepted.');
        return;
      }
      if (f.size > MAX_SIZE) {
        setError('File exceeds the 10 MB maximum size limit.');
        return;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid]);
  };

  const handleAutofill = async () => {
    if (files.length === 0) {
      setError('Please upload or capture a document first, then click Autofill.');
      return;
    }
    setAutofilling(true);
    setAutofillNotice('');
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      const data = await apiFetch('/api/patient/reports/autofill', {
        method: 'POST',
        body: fd,
      });
      if (data?.fields) {
        if (data.fields.reason) setReason(data.fields.reason);
        if (data.fields.doctorName) setDoctorName(data.fields.doctorName);
        if (data.fields.date) setVisitDate(data.fields.date);
        if (data.fields.type) setType(data.fields.type);
        setAutofillNotice('Filled automatically, please check.');
      }
      // If autofill fails, leave form empty and show NO error popup
    } catch {
      // Silent fallback per spec
    } finally {
      setAutofilling(false);
    }
  };

  const openCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setError('Camera access unavailable. Please upload an image file instead.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const photoFile = new File([blob], `camera-${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          validateAndAddFiles([photoFile]);
        }
      },
      'image/jpeg',
      0.9
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!reason.trim() || !doctorName.trim() || !visitDate || !type) {
      setError('Please fill in all fields.');
      return;
    }
    if (files.length === 0) {
      setError('Please upload a file or capture at least one photo.');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('reason', reason.trim());
      fd.append('doctorName', doctorName.trim());
      fd.append('visitDate', visitDate);
      fd.append('type', type);
      files.forEach((f) => fd.append('files', f));

      await apiFetch('/api/patient/reports', {
        method: 'POST',
        body: fd,
      });

      stopCamera();
      setReason('');
      setDoctorName('');
      setFiles([]);
      setAutofillNotice('');
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleAutofill}
            disabled={autofilling}
            title="Autofill from uploaded document"
          >
            <Sparkles size={15} />
            <span>{autofilling ? 'Reading...' : 'Autofill'}</span>
          </button>

          <h3 style={{ margin: 0, fontSize: '1.08rem' }}>Add Document</h3>

          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        {autofillNotice && (
          <div
            className="badge badge-sage"
            style={{ width: '100%', padding: '8px 12px', marginBottom: 12, borderRadius: 10 }}
          >
            {autofillNotice}
          </div>
        )}

        {error && (
          <div
            className="badge badge-danger"
            style={{ width: '100%', padding: '8px 12px', marginBottom: 12, borderRadius: 10 }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Reason for Visit (one line)</label>
            <input
              className="input"
              placeholder="e.g., Persistent cough & chest check"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div>
              <label className="label">Doctor Name</label>
              <input
                className="input"
                placeholder="e.g., Dr. Demo Sharma"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">Type of Report</label>
            <select
              className="select"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="Lab report">Lab report</option>
              <option value="Prescription">Prescription</option>
              <option value="Imaging">Imaging</option>
            </select>
          </div>

          <div>
            <label className="label">Upload File or Capture Photos (JPG, PNG, WEBP, PDF — max 10 MB)</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Choose File(s)</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  multiple
                  hidden
                  onChange={(e) => {
                    validateAndAddFiles(Array.from(e.target.files || []));
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={cameraOpen ? stopCamera : openCamera}
              >
                <Camera size={15} />
                <span>{cameraOpen ? 'Close Camera' : 'Camera'}</span>
              </button>
            </div>
          </div>

          {cameraOpen && (
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 10,
                background: 'var(--bg)',
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                style={{ width: '100%', borderRadius: 8, maxHeight: 220, objectFit: 'cover' }}
              />
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={capturePhoto}>
                  Capture Photo Page
                </button>
              </div>
            </div>
          )}

          {files.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {files.map((f, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-subtle)',
                    fontSize: '0.84rem',
                  }}
                >
                  <span>
                    {f.name} ({(f.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Images will be combined into a single stored PDF.
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving PDF...' : 'Save Document'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
