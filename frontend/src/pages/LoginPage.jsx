import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRound, Stethoscope, Timer, BrainCircuit, Trash2 } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import EcgLine from '../components/EcgLine';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

const DEMO = {
  patient: { identifier: 'patient@demo.com', password: 'pat123' },
  doctor: { identifier: 'doctor@demo.com', password: 'doc123' },
};

const POINTS = [
  { icon: Timer, text: 'Patients choose how long a doctor can see a report.' },
  { icon: BrainCircuit, text: 'Doctors screen with AI and reply from one place.' },
  { icon: Trash2, text: 'Delete reports and messages whenever you like.' },
];

export default function LoginPage() {
  const [role, setRole] = useState('patient');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const useDemo = (r) => {
    setRole(r);
    setIdentifier(DEMO[r].identifier);
    setPassword(DEMO[r].password);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length > 6) {
      setError('Password must be a maximum of 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ role, identifier, password }),
      });
      loginSuccess(data.token, data.user);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/patient');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ml-login">
      <aside className="ml-login-art">
        <EcgLine className="ml-login-ecg" />
        <Link to="/" className="ml-login-brand" aria-label="MedLink home">
          <Logo />
        </Link>

        <div className="ml-login-copy">
          <h1>Share records for as long as you choose.</h1>
          <ul>
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="ml-login-icon">
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="ml-login-main">
        <div className="ml-login-top">
          <ThemeToggle persist={false} />
        </div>

        <div className="ml-login-card">
          <h2>Welcome back</h2>
          <p className="ml-login-lead">Choose your portal and sign in.</p>

          <div className="ml-role" role="tablist" aria-label="Portal role">
            {[
              { key: 'patient', label: 'Patient', icon: UserRound },
              { key: 'doctor', label: 'Doctor', icon: Stethoscope },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={role === key}
                className={`ml-role-btn ${role === key ? 'on' : ''}`}
                onClick={() => setRole(key)}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div
              className="badge badge-danger"
              style={{ width: '100%', padding: '9px 12px', marginBottom: 14, borderRadius: 10 }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="label">Name or Email</label>
              <input
                className="input"
                placeholder={role === 'doctor' ? 'doctor@demo.com' : 'patient@demo.com'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Password (max 6 characters)</label>
              <input
                type="password"
                className="input"
                maxLength={6}
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : `Sign in as ${role === 'doctor' ? 'doctor' : 'patient'}`}
            </button>
          </form>

          <div className="ml-demo">
            <span>Just looking?</span>
            <button type="button" onClick={() => useDemo('patient')}>
              Fill demo patient
            </button>
            <button type="button" onClick={() => useDemo('doctor')}>
              Fill demo doctor
            </button>
          </div>

          <p className="ml-login-foot">
            New to MedLink?{' '}
            <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
