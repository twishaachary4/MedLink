import { useEffect, useState } from 'react';
import { Check, Pencil, XCircle, Send, CheckCheck, History } from 'lucide-react';
import { apiFetch } from '../../services/api';
import DisclaimerBanner from '../../components/DisclaimerBanner';
import ConfirmModal from '../../components/ConfirmModal';

export default function ReviewQueuePage() {
  const [screenings, setScreenings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [notesMap, setNotesMap] = useState({});
  const [editSummaryMap, setEditSummaryMap] = useState({});
  const [editingId, setEditingId] = useState(null);

  const [replyTarget, setReplyTarget] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [confirmReplyOpen, setConfirmReplyOpen] = useState(false);

  const [doneTarget, setDoneTarget] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/doctor/review-queue');
      setScreenings(data.screenings || []);
      setAuditLogs(data.auditLogs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleDecision = async (screeningId, decision) => {
    await apiFetch(`/api/doctor/review/${screeningId}`, {
      method: 'POST',
      body: JSON.stringify({
        decision,
        doctorNotes: notesMap[screeningId] || '',
        editedSummary: editSummaryMap[screeningId] || '',
      }),
    });
    setEditingId(null);
    setStatusMsg(`Screening marked as ${decision}.`);
    loadQueue();
  };

  const handleSendReply = async () => {
    await apiFetch(`/api/doctor/review/${replyTarget._id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message: replyMessage }),
    });
    setConfirmReplyOpen(false);
    setReplyTarget(null);
    setReplyMessage('');
    setStatusMsg('Reviewed reply sent to patient inbox. Report access removed.');
    loadQueue();
  };

  const handleConfirmDone = async () => {
    await apiFetch(`/api/doctor/review/${doneTarget._id}/done`, {
      method: 'POST',
    });
    setDoneTarget(null);
    setStatusMsg('Case closed. Report access removed.');
    loadQueue();
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Review Queue &amp; Audit Trail</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
        Accept, Edit, or Reject every AI result before replying or closing the case.
      </p>

      <DisclaimerBanner />

      {statusMsg && (
        <div
          className="badge badge-sage"
          style={{ width: '100%', padding: '10px 14px', marginBottom: 16, borderRadius: 10 }}
        >
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="card">Loading review queue...</div>
      ) : screenings.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          No open AI screenings in the review queue.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
          {screenings.map((s) => (
            <div key={s._id} className="card">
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
                  <strong style={{ fontSize: '1.08rem' }}>{s.patientName}</strong>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 10 }}>{s.reason}</span>
                </div>
                <span className="badge badge-blue">Status: {s.reviewStatus}</span>
              </div>

              <p style={{ marginBottom: 12 }}>
                {s.reviewStatus === 'edited' && s.editedSummary
                  ? s.editedSummary
                  : s.possibleFindingsSummary}
              </p>

              {editingId === s._id && (
                <div style={{ marginBottom: 12 }}>
                  <label className="label">Edited Non-Diagnostic Summary</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={editSummaryMap[s._id] ?? s.possibleFindingsSummary}
                    onChange={(e) =>
                      setEditSummaryMap({ ...editSummaryMap, [s._id]: e.target.value })
                    }
                  />
                </div>
              )}

              <div style={{ marginBottom: 14 }}>
                <label className="label">Clinician Notes</label>
                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="Add your clinical notes..."
                  value={notesMap[s._id] ?? s.doctorNotes ?? ''}
                  onChange={(e) => setNotesMap({ ...notesMap, [s._id]: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() => handleDecision(s._id, 'accepted')}
                  >
                    <Check size={14} /> Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      if (editingId === s._id) {
                        handleDecision(s._id, 'edited');
                      } else {
                        setEditingId(s._id);
                      }
                    }}
                  >
                    <Pencil size={14} /> {editingId === s._id ? 'Save Edit' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => handleDecision(s._id, 'rejected')}
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>

                {s.reviewStatus !== 'pending' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setReplyTarget(s)}
                    >
                      <Send size={14} /> Reply
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setDoneTarget(s)}
                    >
                      <CheckCheck size={14} /> Done
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Audit Trail */}
      <div className="card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <History size={18} /> Audit Trail
        </h3>
        {auditLogs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No audit events logged yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {auditLogs.map((log) => (
              <div
                key={log._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  fontSize: '0.85rem',
                }}
              >
                <div>
                  <strong>{log.action}</strong> · {log.userName} —{' '}
                  <span style={{ color: 'var(--text-muted)' }}>{log.details}</span>
                </div>
                <span style={{ color: 'var(--text-muted)' }}>
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {replyTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 480 }}>
            <h3 style={{ marginBottom: 6 }}>Reply to {replyTarget.patientName}</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Your reviewed AI decision-support summary and this message will be sent to the patient’s Inbox.
            </p>
            <textarea
              className="textarea"
              rows={4}
              placeholder="Write your message to the patient..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setReplyTarget(null);
                  setReplyMessage('');
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!replyMessage.trim()}
                onClick={() => setConfirmReplyOpen(true)}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmReplyOpen}
        title="Confirm Reply"
        message="Are you sure you want to send? After sending, the report will be removed from your side."
        confirmLabel="Send"
        cancelLabel="Cancel"
        onConfirm={handleSendReply}
        onCancel={() => setConfirmReplyOpen(false)}
      />

      <ConfirmModal
        open={Boolean(doneTarget)}
        title="Close Case"
        message="Are you sure? Closing the case will remove the report from your side."
        confirmLabel="Yes"
        cancelLabel="No"
        onConfirm={handleConfirmDone}
        onCancel={() => setDoneTarget(null)}
      />
    </div>
  );
}
