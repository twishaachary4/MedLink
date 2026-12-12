import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import PdfViewerModal from '../../components/PdfViewerModal';
import ConfirmModal from '../../components/ConfirmModal';

export default function DoctorPatients() {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeShare, setActiveShare] = useState(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const navigate = useNavigate();

  const loadShares = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/doctor/patients');
      setShares(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShares();
  }, []);

  const handleConfirmSend = async () => {
    await apiFetch(`/api/doctor/shares/${activeShare._id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message: replyText }),
    });
    setConfirmSendOpen(false);
    setReplyOpen(false);
    setActiveShare(null);
    setReplyText('');
    setStatusMsg('Reply sent to patient inbox. Report access has been removed.');
    loadShares();
  };

  const handleDelete = async () => {
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await apiFetch(`/api/doctor/shares/${target._id}`, { method: 'DELETE' });
      setShares((prev) => prev.filter((x) => x._id !== target._id));
      setStatusMsg('Case deleted from your inbox.');
    } catch (err) {
      setStatusMsg(err.message || 'Could not delete the case.');
    }
  };

  return (
    <div>
      <h1 className="page-title">Patients</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Patients with active shared reports. Open any PDF to Scan with AI or send a direct Reply.
      </p>

      {statusMsg && (
        <div
          className="badge badge-sage"
          style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}
        >
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="card">Loading active patient shares...</div>
      ) : shares.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 36 }}>
          No active shared reports right now.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shares.map((s) => (
            <div
              key={s._id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>
                  {s.patientName}
                </div>
                <div style={{ fontSize: '0.92rem', marginBottom: 6 }}>{s.reportTitle}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={13} /> Access expires: {new Date(s.expiresAt).toLocaleDateString()}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setActiveShare(s)}
                >
                  <FileText size={15} />
                  Open PDF
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => setDeleteTarget(s)}
                  aria-label={`Delete ${s.patientName}'s report`}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PdfViewerModal
        open={Boolean(activeShare) && !replyOpen}
        title={activeShare ? `${activeShare.patientName} — ${activeShare.reportTitle}` : ''}
        pdfUrl={activeShare ? `/api/doctor/shares/${activeShare._id}/pdf` : ''}
        onClose={() => setActiveShare(null)}
        doctorActions={{
          onReply: () => setReplyOpen(true),
          onScan: () => {
            const id = activeShare._id;
            setActiveShare(null);
            navigate(`/doctor/screening?shareId=${id}`);
          },
        }}
      />

      {replyOpen && activeShare && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 480 }}>
            <h3 style={{ marginBottom: 6 }}>Reply to {activeShare.patientName}</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 14 }}>
              Sending a direct reply will deliver it to the patient’s Inbox and remove your access to this report.
            </p>
            <textarea
              className="textarea"
              rows={5}
              placeholder="Write your clinical guidance or response..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setReplyOpen(false);
                  setReplyText('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!replyText.trim()}
                onClick={() => setConfirmSendOpen(true)}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this case?"
        message={deleteTarget ? `${deleteTarget.patientName}'s shared report will be removed from your inbox and you will lose access to it. This cannot be undone.` : ''}
        confirmLabel="Delete"
        cancelLabel="Keep"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={confirmSendOpen}
        title="Confirm Reply"
        message="Are you sure you want to send? Once sent, the report will be removed from your access."
        confirmLabel="Send"
        cancelLabel="Cancel"
        onConfirm={handleConfirmSend}
        onCancel={() => setConfirmSendOpen(false)}
      />
    </div>
  );
}
