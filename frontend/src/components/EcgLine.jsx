// A decorative heartbeat trace. One dim base line plus a bright pulse that scans along it.
const BEAT_STARTS = [100, 330, 560, 790, 1020];
const BEAT = 'l8,-10 l10,10 h24 l8,10 l12,-52 l12,64 l8,-22 h34 l10,-14 l14,14';

function buildPath() {
  let d = 'M0,60';
  BEAT_STARTS.forEach((x) => {
    d += ` H${x} ${BEAT}`;
  });
  return `${d} H1200`;
}

const PATH = buildPath();

export default function EcgLine({ className = '' }) {
  return (
    <svg
      className={`ecg ${className}`}
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="ecg-base" d={PATH} pathLength="1000" />
      <path className="ecg-pulse" d={PATH} pathLength="1000" />
    </svg>
  );
}
