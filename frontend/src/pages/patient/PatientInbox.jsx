import { useEffect, useState } from 'react';
import { Inbox } from 'lucide-react';
import { apiFetch } from '../../services/api';
import DisclaimerBanner from '../../components/DisclaimerBanner';

export default function PatientInbox() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/patient/inbox')
      .then(setMessages)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Inbox</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
        Replies and clinician-reviewed results from your doctors, newest first.
      </p>

      <DisclaimerBanner />

      {loading ? (
        <div className="card">Loading inbox...</div>
      ) : messages.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <Inbox size={28} style={{ marginBottom: 10 }} />
          <div>No doctor replies yet. Share a report to receive clinician feedback.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m) => (
            <div key={m._id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.05rem' }}>{m.doctorName}</strong>
                  {m.reason && (
                    <span style={{ color: 'var(--text-muted)', marginLeft: 10, fontSize: '0.88rem' }}>
                      Re: {m.reason}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {new Date(m.createdAt).toLocaleString()}
                </span>
              </div>

              {m.reviewedResultSummary && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    marginBottom: 12,
                    fontSize: '0.9rem',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--primary)', marginBottom: 4 }}>
                    Reviewed Decision-Support Summary
                  </div>
                  {m.reviewedResultSummary}
                </div>
              )}

              <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
