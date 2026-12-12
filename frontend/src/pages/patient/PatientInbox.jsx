import { useEffect, useState } from 'react';
import { Inbox, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import ConfirmModal from '../../components/ConfirmModal';

export default function PatientInbox() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/patient/inbox')
      .then(setMessages)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    setError('');
    try {
      await apiFetch(`/api/patient/inbox/${target._id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m._id !== target._id));
    } catch (err) {
      setError(err.message || 'Could not delete the message.');
    }
  };

  return (
    <div>
      <h1 className="page-title">Inbox</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
        Replies and clinician-reviewed results from your doctors, newest first.
      </p>

      <DisclaimerBanner />

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}>
          {error}
        </div>
      )}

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
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => setDeleteTarget(m)}
                    aria-label={`Delete message from ${m.doctorName}`}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this message?"
        message="This message from your doctor will be permanently removed from your inbox."
        confirmLabel="Delete"
        cancelLabel="Keep"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
