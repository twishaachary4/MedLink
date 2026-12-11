export default function Logo({ size = 34, showText = true }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <img
        src="/logo.png"
        alt="MedLink logo"
        style={{
          width: size,
          height: size,
          borderRadius: 10,
          objectFit: 'cover',
          background: '#FAF8F1',
          padding: 2,
          border: '1px solid var(--border)',
        }}
      />
      {showText && (
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 700,
            fontSize: size > 32 ? '1.22rem' : '1.08rem',
            letterSpacing: '-0.02em',
          }}
        >
          Med<span style={{ color: 'var(--primary)' }}>Link</span>
        </span>
      )}
    </div>
  );
}
