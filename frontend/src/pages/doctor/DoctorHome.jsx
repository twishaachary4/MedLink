import { useEffect, useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function DoctorHome() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/doctor/home')
      .then(setCases)
      .finally(() => setLoading(false));
  }, []);

  const repliedCases = cases.filter((c) => c.status === 'replied');
  const otherCases = cases.filter((c) => c.status !== 'replied');

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Reviewed Cases</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Cases where a reply was sent show your reply as proof. Report files are removed once replied or closed.
      </p>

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
                      <span className="badge badge-sage">
                        <CheckCircle2 size={13} /> Replied · Report Removed
                      </span>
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
                    <span className="badge">
                      <Lock size={12} /> {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
