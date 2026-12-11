import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { apiFetch } from '../services/api';

export default function Footer() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFeedback = async (e) => {
    e.preventDefault();
    setStatus('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/public/feedback', {
        method: 'POST',
        body: JSON.stringify({ name, email, message }),
      });
      setStatus(res.message || 'Feedback saved.');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const row = { display: 'flex', alignItems: 'center', gap: 10 };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ color: 'var(--text-muted)', marginTop: 14, maxWidth: 420 }}>
              MedLink is a multimodal clinical decision-support prototype designed to help
              patients organize records and clinicians review AI-assisted insights safely.
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                marginTop: 20,
                fontSize: '0.92rem',
                color: 'var(--text-muted)',
              }}
            >
              <div style={row}>
                <Mail size={16} color="var(--primary)" />
                <span>support@medlink-clinical.demo</span>
              </div>
              <div style={row}>
                <Phone size={16} color="var(--primary)" />
                <span>+91 80 4123 8890</span>
              </div>
              <div style={row}>
                <MapPin size={16} color="var(--primary)" />
                <span>42 Residency Road, Clinical Innovation Wing, Bengaluru</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 22, background: 'var(--bg)' }}>
            <h4 style={{ marginBottom: 6 }}>Send Feedback</h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 14 }}>
              Questions or prototype suggestions? Submissions are stored directly in our database.
            </p>
            <form
              onSubmit={handleFeedback}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div className="grid-2">
                <input
                  className="input"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Share your feedback..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: '0.84rem', color: 'var(--primary)' }}>{status}</span>
                <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MedLink. Decision support, not diagnosis.</span>
          <span style={{ display: 'flex', gap: 18 }}>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
