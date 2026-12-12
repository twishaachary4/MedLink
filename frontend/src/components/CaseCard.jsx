import { useEffect, useState } from 'react';
import { FileText, Share2, BrainCircuit, MessageSquareReply, Lock } from 'lucide-react';

const STEPS = [
  { icon: Share2, label: 'Patient shares the report' },
  { icon: BrainCircuit, label: 'Doctor runs AI screening' },
  { icon: MessageSquareReply, label: 'Doctor replies to the patient' },
  { icon: Lock, label: 'Access closes automatically' },
];

const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function useCountdown(totalMs) {
  const [left, setLeft] = useState(totalMs);
  useEffect(() => {
    const end = Date.now() + totalMs;
    const id = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(id);
  }, [totalMs]);
  const s = Math.floor(left / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

const pad = (n) => String(n).padStart(2, '0');

// A sample "case file" whose access window runs out. Purely illustrative (demo data).
export default function CaseCard() {
  const t = useCountdown(WINDOW_MS);

  return (
    <div className="case-card" aria-label="Example of a shared case with a time-limited access window">
      <div className="case-head">
        <div className="case-file">
          <FileText size={20} />
        </div>
        <div>
          <div className="case-title">Chest X-ray</div>
          <div className="case-sub">Demo Patient to Dr. Demo Sharma</div>
        </div>
        <span className="case-tag">Sample</span>
      </div>

      <div className="case-clock">
        <svg className="ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="ring-track" cx="60" cy="60" r="52" />
          <circle className="ring-run" cx="60" cy="60" r="52" />
        </svg>
        <div className="clock-read">
          <div className="clock-label">Doctor access ends in</div>
          <div className="clock-digits">
            {t.d}d {pad(t.h)}h {pad(t.m)}m {pad(t.s)}s
          </div>
        </div>
      </div>

      <ol className="case-steps">
        {STEPS.map(({ icon: Icon, label }, i) => (
          <li key={label} className={`case-step step-${i + 1}`}>
            <span className="step-dot">
              <Icon size={14} />
            </span>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
