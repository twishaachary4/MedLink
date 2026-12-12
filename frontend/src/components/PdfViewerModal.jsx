import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ScanSearch, MessageSquareReply } from 'lucide-react';
import { getToken } from '../services/api';

export default function PdfViewerModal({
  open,
  title,
  pdfUrl,
  onClose,
  doctorActions,
}) {
  const [blobUrl, setBlobUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !pdfUrl) return;
    let revoked = false;
    let objectUrl = '';

    setError('');
    setBlobUrl('');

    fetch(pdfUrl, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load PDF.');
        return res.blob();
      })
      .then((blob) => {
        if (revoked) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err) => {
        if (!revoked) setError(err.message);
      });

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, pdfUrl]);

  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div
        className="modal-panel"
        style={{
          maxWidth: 960,
          height: '88vh',
          maxHeight: '88vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h3 style={{ margin: 0 }}>{title || 'Document Viewer'}</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* The viewer area fills the leftover height and keeps the document centred. */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            background: 'var(--bg-subtle)',
          }}
        >
          {error ? (
            <div style={{ padding: 24, color: 'var(--danger)' }}>{error}</div>
          ) : !blobUrl ? (
            <div style={{ padding: 24, color: 'var(--text-muted)' }}>Loading PDF...</div>
          ) : (
            <iframe
              // view=Fit shows the whole page in the middle of the viewer; navpanes/pagemode hide
              // the thumbnail sidebar that used to push the page off to one side.
              src={`${blobUrl}#view=Fit&zoom=page-fit&navpanes=0&pagemode=none`}
              title={title || 'PDF'}
              style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
            />
          )}
        </div>

        {doctorActions && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 16,
              paddingTop: 12,
              borderTop: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={doctorActions.onReply}
            >
              <MessageSquareReply size={16} />
              Reply
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={doctorActions.onScan}
            >
              <ScanSearch size={16} />
              Scan
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
