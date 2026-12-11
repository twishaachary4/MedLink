import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, BrainCircuit, AlertCircle, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../services/api';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import HeatmapOverlay from '../../components/HeatmapOverlay';

export default function AiScreeningPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [shares, setShares] = useState([]);
  const [selectedShareId, setSelectedShareId] = useState(searchParams.get('shareId') || '');
  const [params, setParams] = useState({
    age: '',
    bloodPressure: '',
    bloodSugar: '',
    heartRate: '',
    temperature: '',
    oxygenSaturation: '',
    symptoms: '',
    notes: '',
  });
  const [extracting, setExtracting] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    apiFetch('/api/doctor/patients')
      .then((list) => {
        setShares(list);
        if (!selectedShareId && list.length > 0) {
          setSelectedShareId(list[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  const handleExtract = async () => {
    if (!selectedShareId) return;
    setError('');
    setExtracting(true);
    try {
      const extracted = await apiFetch(`/api/doctor/screening/extract/${selectedShareId}`, {
        method: 'POST',
      });
      setParams((prev) => ({ ...prev, ...extracted }));
    } catch (err) {
      setError(err.message);
    } finally {
      setExtracting(false);
    }
  };

  const handleRunScreening = async (e) => {
    e.preventDefault();
    if (!selectedShareId) return;
    setError('');
    setRunning(true);
    try {
      const data = await apiFetch(`/api/doctor/screening/run/${selectedShareId}`, {
        method: 'POST',
        body: JSON.stringify({ clinicalParams: params }),
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const confidenceBadge = (level) => {
    if (level === 'high') return 'badge badge-sage';
    if (level === 'medium') return 'badge badge-blue';
    return 'badge badge-warning';
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Multimodal AI Screening</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
        Combine shared medical imaging/PDFs with structured clinical parameters for decision support.
      </p>

      <DisclaimerBanner />

      {error && (
        <div
          className="badge badge-danger"
          style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}
        >
          {error}
        </div>
      )}

      <div className="card" style={{ marginBottom: 22 }}>
        <form onSubmit={handleRunScreening} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <label className="label">Select Active Patient Case</label>
              <select
                className="select"
                value={selectedShareId}
                onChange={(e) => {
                  setSelectedShareId(e.target.value);
                  setResult(null);
                }}
              >
                <option value="">-- Choose a patient case --</option>
                {shares.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.patientName} — {s.reportTitle}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={!selectedShareId || extracting}
              onClick={handleExtract}
            >
              <Sparkles size={15} />
              {extracting ? 'Extracting...' : 'Extract from Report'}
            </button>
          </div>

          <div className="grid-3">
            <div>
              <label className="label">Age</label>
              <input
                className="input"
                placeholder="e.g., 45 yrs"
                value={params.age}
                onChange={(e) => setParams({ ...params, age: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Blood Pressure</label>
              <input
                className="input"
                placeholder="e.g., 138/86 mmHg"
                value={params.bloodPressure}
                onChange={(e) => setParams({ ...params, bloodPressure: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Blood Sugar</label>
              <input
                className="input"
                placeholder="e.g., 114 mg/dL"
                value={params.bloodSugar}
                onChange={(e) => setParams({ ...params, bloodSugar: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Heart Rate</label>
              <input
                className="input"
                placeholder="e.g., 88 bpm"
                value={params.heartRate}
                onChange={(e) => setParams({ ...params, heartRate: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Temperature</label>
              <input
                className="input"
                placeholder="e.g., 99.6 F"
                value={params.temperature}
                onChange={(e) => setParams({ ...params, temperature: e.target.value })}
              />
            </div>
            <div>
              <label className="label">SpO2</label>
              <input
                className="input"
                placeholder="e.g., 96%"
                value={params.oxygenSaturation}
                onChange={(e) => setParams({ ...params, oxygenSaturation: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="label">Symptoms</label>
              <input
                className="input"
                placeholder="e.g., Persistent dry cough for 10 days, mild fatigue"
                value={params.symptoms}
                onChange={(e) => setParams({ ...params, symptoms: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Additional Clinical Notes</label>
              <input
                className="input"
                placeholder="Optional history or vitals context"
                value={params.notes}
                onChange={(e) => setParams({ ...params, notes: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!selectedShareId || running}
            >
              <BrainCircuit size={16} />
              {running ? 'Running Multimodal Screening...' : 'Run AI Screening'}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <DisclaimerBanner />

          {result.abstained?.isAbstained && (
            <div className="card" style={{ borderColor: 'var(--warning)', background: 'var(--warning-soft)' }}>
              <h3 style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={18} /> System Abstained — Clinician Review Recommended
              </h3>
              <p style={{ margin: 0 }}>{result.abstained.reason}</p>
            </div>
          )}

          {result.disagreementFlag?.hasDisagreement && (
            <div className="card" style={{ borderColor: 'var(--danger)', background: 'var(--danger-soft)' }}>
              <h3 style={{ marginBottom: 6, color: 'var(--danger)' }}>
                Modality Disagreement Flagged
              </h3>
              <p style={{ margin: 0 }}>{result.disagreementFlag.explanation}</p>
            </div>
          )}

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ marginBottom: 10 }}>Possible Findings Summary</h3>
              <p style={{ marginBottom: 16 }}>{result.possibleFindingsSummary}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(result.findings || []).map((f, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <strong>{f.label}</strong>
                      <span className={confidenceBadge(f.confidenceLevel)}>
                        {f.confidenceLevel} · {f.confidencePercent}%
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {f.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <HeatmapOverlay
                imageUrl={result.previewImageUrl}
                regions={result.heatmapRegions || []}
              />
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Clinical Parameter Risk Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(result.parameterImpacts || []).map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <strong>{p.parameter}</strong>{' '}
                    <span style={{ color: 'var(--text-muted)' }}>({p.value || 'N/A'})</span>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{p.note}</div>
                  </div>
                  <span
                    className={`badge ${
                      p.direction === 'raised'
                        ? 'badge-danger'
                        : p.direction === 'lowered'
                          ? 'badge-sage'
                          : ''
                    }`}
                  >
                    {p.direction === 'raised'
                      ? 'Raised Risk'
                      : p.direction === 'lowered'
                        ? 'Lowered Risk'
                        : 'Neutral'}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/doctor/review-queue')}
              >
                Proceed to Review Queue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
