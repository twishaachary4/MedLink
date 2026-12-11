import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { apiFetch } from '../../services/api';

export default function AuditTrailPage() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/doctor/audit-trail')
      .then((data) => setAuditLogs(data.auditLogs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-fade">
      <h1 className="page-title">Audit Trail</h1>
      <p className="page-sub">
        A timestamped record of every AI screening run and action taken from your account.
      </p>

      <div className="card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <History size={18} /> Recent activity
        </h3>
        {loading ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Loading audit trail...</p>
        ) : auditLogs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No audit events logged yet.</p>
        ) : (
          <div className="audit-list">
            {auditLogs.map((log) => (
              <div key={log._id} className="audit-row">
                <div>
                  <strong>{log.action}</strong> · {log.userName} —{' '}
                  <span style={{ color: 'var(--text-muted)' }}>{log.details}</span>
                </div>
                <span className="audit-time">{new Date(log.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
