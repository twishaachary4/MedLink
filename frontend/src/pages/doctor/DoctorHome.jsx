import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';

export default function DoctorHome() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/doctor/home')
      .then(setCases)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    setError('');
    try {
      await apiFetch(`/api/doctor/shares/${target._id}`, { method: 'DELETE' });
      setCases((prev) => prev.filter((c) => c._id !== target._id));
    } catch (err) {
      setError(err.message || 'Could not delete the case.');
    }
  };

  const deleteButton = (c) => (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      style={{ color: 'var(--danger)' }}
      onClick={() => setDeleteTarget(c)}
      aria-label={`Delete case for ${c.patientName}`}
      title="Delete"
    >
      <Trash2 size={16} />
    </button>
  );

  const repliedCases = cases.filter((c) => c.status === 'replied');
  const otherCases = cases.filter((c) => c.status !== 'replied');

  return (
    <div>
      <h1 className="page-title">Reviewed Cases</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Cases where a reply was sent show your reply as proof. Report files are removed once replied or closed.
      </p>

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card">Loading cases...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <section>
            <h3 style={{ marginBottom: 12 }}>Replied Cases</h3>
            {repliedCases.length === 0 ? (
              <div className="card" style={{ color: 'var(--text-muted)' }}>
                No replied cases yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {repliedCases.map((c) => (
                  <div key={c._id} className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <strong>{c.patientName}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: 10 }}>
                          {c.reason}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge-sage">
                          <CheckCircle2 size={13} /> Replied · Report Removed
                        </span>
                        {deleteButton(c)}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: 'var(--bg-subtle)',
                        fontSize: '0.92rem',
                      }}
                    >
                      <strong>Reply sent:</strong> {c.replyText}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 style={{ marginBottom: 12 }}>Other Cases (Active / Closed)</h3>
            {otherCases.length === 0 ? (
              <div className="card" style={{ color: 'var(--text-muted)' }}>
                No other cases.
              </div>
            ) : (
              <div className="grid-2">
                {otherCases.map((c) => (
                  <div key={c._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.patientName}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{c.reason}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="badge">
                        <Lock size={12} /> {c.status}
                      </span>
                      {deleteButton(c)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this case?"
        message={deleteTarget ? `The case for ${deleteTarget.patientName} will be removed from your inbox. This cannot be undone.` : ''}
        confirmLabel="Delete"
        cancelLabel="Keep"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
