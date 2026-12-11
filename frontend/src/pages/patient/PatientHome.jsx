import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Trash2, FilePlus2, X } from 'lucide-react';
import { apiFetch } from '../../services/api';
import PdfViewerModal from '../../components/PdfViewerModal';
import ConfirmModal from '../../components/ConfirmModal';

export default function PatientHome() {
  const { refreshKey, openAddModal } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const doctorFilter = searchParams.get('doctor') || '';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewerReport, setViewerReport] = useState(null);
  const [editingReport, setEditingReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadReports = async () => {
    setLoading(true);
    try {
      const qs = doctorFilter ? `?doctorName=${encodeURIComponent(doctorFilter)}` : '';
      const data = await apiFetch(`/api/patient/reports${qs}`);
      setReports(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [refreshKey, doctorFilter]);

  const groupedByMonth = useMemo(() => {
    const groups = new Map();
    for (const r of reports) {
      const d = new Date(r.visitDate);
      const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(r);
    }
    return Array.from(groups.entries());
  }, [reports]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    await apiFetch(`/api/patient/reports/${editingReport._id}`, {
      method: 'PUT',
      body: JSON.stringify({
        reason: editingReport.reason,
        doctorName: editingReport.doctorName,
        visitDate: editingReport.visitDate.slice(0, 10),
        type: editingReport.type,
      }),
    });
    setEditingReport(null);
    loadReports();
  };

  const handleDelete = async () => {
    await apiFetch(`/api/patient/reports/${deleteTarget._id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    loadReports();
  };

  const badgeClass = (type) => {
    if (type === 'Imaging') return 'badge badge-blue';
    if (type === 'Prescription') return 'badge badge-sage';
    return 'badge';
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Medical Timeline</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Your uploaded reports grouped by month, newest first.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <FilePlus2 size={17} />
          Add Document
        </button>
      </div>

      {doctorFilter && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 18,
          }}
          className="badge badge-blue"
        >
          <span>Filtered by doctor: {doctorFilter}</span>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              display: 'inline-flex',
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="card">Loading timeline...</div>
      ) : groupedByMonth.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            No medical reports found yet.
          </p>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            Upload First Document
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          {groupedByMonth.map(([month, items]) => (
            <section key={month}>
              <h3
                style={{
                  fontSize: '1rem',
                  color: 'var(--text-muted)',
                  marginBottom: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {month}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {items.map((r) => (
                  <div
                    key={r._id}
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span className={badgeClass(r.type)}>{r.type}</span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {new Date(r.visitDate).toLocaleDateString()} · {r.doctorName}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '1.03rem' }}>{r.reason}</div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setViewerReport(r)}
                      >
                        <Eye size={14} />
                        View PDF
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingReport({ ...r })}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => setDeleteTarget(r)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <PdfViewerModal
        open={Boolean(viewerReport)}
        title={viewerReport?.reason}
        pdfUrl={viewerReport ? `/api/patient/reports/${viewerReport._id}/pdf` : ''}
        onClose={() => setViewerReport(null)}
      />

      {editingReport && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 460 }}>
            <h3 style={{ marginBottom: 16 }}>Edit Report Details</h3>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="label">Reason for visit</label>
                <input
                  className="input"
                  value={editingReport.reason}
                  onChange={(e) =>
                    setEditingReport((prev) => ({ ...prev, reason: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="label">Doctor Name</label>
                <input
                  className="input"
                  value={editingReport.doctorName}
                  onChange={(e) =>
                    setEditingReport((prev) => ({ ...prev, doctorName: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid-2">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input"
                    value={editingReport.visitDate.slice(0, 10)}
                    onChange={(e) =>
                      setEditingReport((prev) => ({ ...prev, visitDate: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select
                    className="select"
                    value={editingReport.type}
                    onChange={(e) =>
                      setEditingReport((prev) => ({ ...prev, type: e.target.value }))
                    }
                  >
                    <option value="Lab report">Lab report</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Imaging">Imaging</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingReport(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Report"
        message="Are you sure you want to delete this report and its stored PDF?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
