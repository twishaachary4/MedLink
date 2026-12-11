import { useEffect, useState } from 'react';
import { Search, Send, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function SendToDoctor() {
  const [reports, setReports] = useState([]);
  const [selectedReports, setSelectedReports] = useState([]);
  const [query, setQuery] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    apiFetch('/api/patient/reports').then(setReports).catch(() => {});
    apiFetch('/api/patient/doctors/search').then(setDoctors).catch(() => {});
  }, []);

  const handleSearch = async (q) => {
    setQuery(q);
    const list = await apiFetch(`/api/patient/doctors/search?q=${encodeURIComponent(q)}`);
    setDoctors(list);
  };

  const toggleReport = (id) => {
    setSelectedReports((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSend = async () => {
    setError('');
    setStatus('');
    if (selectedReports.length === 0 || !selectedDoctor) {
      setError('Select at least one report and confirm a doctor.');
      return;
    }
    setSending(true);
    try {
      const res = await apiFetch('/api/patient/share', {
        method: 'POST',
        body: JSON.stringify({
          doctorId: selectedDoctor._id,
          reportIds: selectedReports,
          expiresInDays,
        }),
      });
      setStatus(res.message);
      setSelectedReports([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Send to Doctor</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Choose one or more reports, verify the clinician by profile details, and grant timed access.
      </p>

      {status && (
        <div
          className="badge badge-sage"
          style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}
        >
          <CheckCircle2 size={16} />
          <span>{status}</span>
        </div>
      )}
      {error && (
        <div
          className="badge badge-danger"
          style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}
        >
          {error}
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Step 1: Select Reports */}
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>1. Select Reports</h3>
          {reports.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No reports available to share.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {reports.map((r) => {
                const checked = selectedReports.includes(r._id);
                return (
                  <label
                    key={r._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 10,
                      border: `1px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
                      background: checked ? 'var(--bg-subtle)' : 'var(--bg)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleReport(r._id)}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.reason}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {r.type} · {new Date(r.visitDate).toLocaleDateString()} · {r.doctorName}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <label className="label">Timed Access Duration (days)</label>
            <select
              className="select"
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(Number(e.target.value))}
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
            </select>
          </div>
        </div>

        {/* Step 2: Find & Confirm Doctor */}
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>2. Find &amp; Confirm Doctor</h3>
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search by doctor name, email, or department..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto' }}>
            {doctors.map((doc) => {
              const active = selectedDoctor?._id === doc._id;
              return (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => setSelectedDoctor(doc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 12,
                    borderRadius: 12,
                    border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                    background: active ? 'var(--bg-subtle)' : 'var(--bg)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: 'var(--text)',
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      color: 'var(--primary-contrast)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    {doc.profilePicture ? (
                      <img
                        src={doc.profilePicture}
                        alt={doc.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      doc.name
                        .split(' ')
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join('')
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{doc.name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {doc.department} · {doc.email}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 18 }}
            disabled={sending || selectedReports.length === 0 || !selectedDoctor}
            onClick={handleSend}
          >
            <Send size={16} />
            {sending ? 'Sharing...' : 'Share Selected Reports'}
          </button>
        </div>
      </div>
    </div>
  );
}
