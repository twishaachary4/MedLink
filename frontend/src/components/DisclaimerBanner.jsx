import { AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner() {
  return (
    <div className="disclaimer-banner" role="alert">
      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
      <span>This is a decision-support suggestion, not a diagnosis.</span>
    </div>
  );
}
