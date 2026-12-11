import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [role, setRole] = useState('patient');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div
        className="container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 20,
        }}
      >
        <Link to="/">
          <Logo />
        </Link>
        <ThemeToggle persist={false} />
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <div className="card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
          <h2 style={{ marginBottom: 6 }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.92rem' }}>
            Choose your portal role and sign in.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              padding: 4,
              background: 'var(--bg-subtle)',
              borderRadius: 12,
              marginBottom: 18,
            }}
          >
            {['patient', 'doctor'].map((r) => (
              <button
                key={r}
                type="button"
                className={`btn btn-sm ${role === r ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setRole(r)}
              >
                {r === 'patient' ? 'Patient' : 'Doctor'}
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
              {loading ? 'Signing in...' : `Sign In as ${role === 'doctor' ? 'Doctor' : 'Patient'}`}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            New to MedLink?{' '}
            <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
