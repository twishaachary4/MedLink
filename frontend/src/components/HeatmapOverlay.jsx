import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { getToken } from '../services/api';

export default function HeatmapOverlay({ imageUrl, regions = [] }) {
  const [showOverlay, setShowOverlay] = useState(true);
  const [src, setSrc] = useState('');

  useEffect(() => {
    if (!imageUrl) return;
    let revoked = false;
    let objectUrl = '';

    fetch(imageUrl, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob || revoked) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {});

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageUrl]);

  if (!imageUrl || !src) {
    return (
      <div
        className="card"
        style={{
          padding: 20,
          textAlign: 'center',
          color: 'var(--text-muted)',
          background: 'var(--bg-subtle)',
        }}
      >
        No raster image preview for this PDF; region coordinates are listed below.
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
          Approximate Visual Attention Overlay
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowOverlay((v) => !v)}
        >
          <Layers size={14} />
          {showOverlay ? 'Hide Heatmap' : 'Show Heatmap'}
        </button>
      </div>

      <div
        style={{
          position: 'relative',
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid var(--border)',
          background: '#0F1419',
        }}
      >
        <img
          src={src}
          alt="Medical screening preview"
          style={{ width: '100%', display: 'block', maxHeight: 420, objectFit: 'contain' }}
        />

        {showOverlay &&
          regions.map((r, idx) => {
            const alpha = Math.min(0.65, Math.max(0.2, Number(r.intensity) || 0.45));
            return (
              <div
                key={idx}
                title={`${r.label} (intensity ${Math.round(alpha * 100)}%)`}
                style={{
                  position: 'absolute',
                  left: `${r.x}%`,
                  top: `${r.y}%`,
                  width: `${r.width}%`,
                  height: `${r.height}%`,
                  background: `radial-gradient(circle, rgba(224, 112, 112, ${alpha}) 0%, rgba(223, 177, 91, ${
                    alpha * 0.65
                  }) 55%, rgba(223, 177, 91, 0) 80%)`,
                  border: '1px dashed rgba(243, 239, 223, 0.55)',
                  borderRadius: 12,
                  pointerEvents: 'none',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 4,
                    left: 6,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    background: 'rgba(15, 20, 25, 0.78)',
                    color: '#F3EFDF',
                    padding: '2px 6px',
                    borderRadius: 6,
                  }}
                >
                  {r.label}
                </span>
              </div>
            );
          })}
      </div>

      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
        Note: Prototype region approximation from vision-language model coordinates (not a true Grad-CAM activation map).
      </p>
    </div>
  );
}
