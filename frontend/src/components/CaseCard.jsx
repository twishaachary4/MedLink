import { FileText, Share2, BrainCircuit, MessageSquareReply, Lock } from 'lucide-react';

const STEPS = [
  { icon: Share2, label: 'Patient shares the report' },
  { icon: BrainCircuit, label: 'Doctor runs AI screening' },
  { icon: MessageSquareReply, label: 'Doctor replies to the patient' },
  { icon: Lock, label: 'Access closes automatically' },
];

// A sample "case file" whose access window runs out. Purely illustrative (demo data).
export default function CaseCard() {
  return (
    <div className="case-card" aria-label="Animated example of a shared case moving from share to screening to reply to closed access">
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

      <div className="case-stage" aria-hidden="true">
        <div className="stage-scan">
          <svg viewBox="0 0 120 90" className="stage-xray">
            <rect x="57" y="8" width="6" height="74" rx="3" fill="#7fd0d6" opacity="0.3" />
            <path d="M54 12 C 30 10 14 30 14 54 C 14 74 28 84 48 82 C 54 81 54 72 54 64 Z" fill="#7fd0d6" opacity="0.2" stroke="#9fe0e4" strokeOpacity="0.5" />
            <path d="M66 12 C 90 10 106 30 106 54 C 106 74 92 84 72 82 C 66 81 66 72 66 64 Z" fill="#7fd0d6" opacity="0.2" stroke="#9fe0e4" strokeOpacity="0.5" />
            <circle className="stage-hot" cx="86" cy="62" r="13" fill="#ff8a5c" />
          </svg>
          <div className="stage-beam" />
          <div className="stage-seal">
            <Lock size={22} />
          </div>
        </div>

        <div className="stage-side">
          <div className="stage-lines">
            <i style={{ width: '88%' }} />
            <i style={{ width: '64%' }} />
            <i style={{ width: '76%' }} />
          </div>
          <div className="stage-status">
            <span className="st st-1"><Share2 size={13} /> Shared</span>
            <span className="st st-2"><BrainCircuit size={13} /> Screening&hellip;</span>
            <span className="st st-3"><MessageSquareReply size={13} /> Reply sent</span>
            <span className="st st-4"><Lock size={13} /> Access closed</span>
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
