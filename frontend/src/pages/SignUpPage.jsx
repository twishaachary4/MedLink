import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, Upload } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SignUpPage() {
  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/api/public/config')
      .then((cfg) => setDemoMode(Boolean(cfg.demoMode)))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 1 || password.length > 6) {
      setError('Password must be between 1 and 6 characters.');
      return;
    }
    if (role === 'doctor') {
      if (!department.trim()) {
        setError('Department is required for doctors.');
        return;
      }
      if (!certificate) {
        setError('Please upload your medical degree certificate (JPG, PNG, WEBP, or PDF).');
        return;
      }
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('role', role);
      fd.append('name', name.trim());
      fd.append('email', email.trim());
      fd.append('password', password);
      if (role === 'doctor') {
        fd.append('department', department.trim());
        fd.append('degreeCertificate', certificate);
      }

      const data = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: fd,
      });
      loginSuccess(data.token, data.user);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/patient');
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
        <div className="card" style={{ width: '100%', maxWidth: 480, padding: 28 }}>
          <h2 style={{ marginBottom: 6 }}>Create MedLink Account</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 18, fontSize: '0.92rem' }}>
            Select whether you are signing up as a Patient or a Doctor.
          </p>

          {demoMode && role === 'doctor' && (
            <div
              className="badge badge-sage"
              style={{
                width: '100%',
                padding: '9px 12px',
                marginBottom: 16,
                borderRadius: 10,
                justifyContent: 'flex-start',
              }}
            >
              <Info size={15} />
              <span>Demo mode: certificate verification is bypassed.</span>
            </div>
          )}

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
                onClick={() => {
                  setRole(r);
                  setError('');
                }}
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
              <label className="label">Full Name</label>
              <input
                className="input"
                placeholder={role === 'doctor' ? 'Dr. Priya Nair' : 'Aarav Mehta'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="label">Password (maximum 6 characters)</label>
              <input
                type="password"
                className="input"
                maxLength={6}
                placeholder="Up to 6 chars"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {role === 'doctor' && (
              <>
                <div>
                  <label className="label">Department</label>
                  <input
                    className="input"
                    placeholder="e.g., Radiology, Internal Medicine, Cardiology"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label">
                    Medical Degree Certificate (JPG, PNG, WEBP, or PDF — max 10 MB)
                  </label>
                  <label
                    className="btn btn-secondary"
                    style={{ width: '100%', justifyContent: 'flex-start', cursor: 'pointer' }}
                  >
                    <Upload size={16} />
                    <span>{certificate ? certificate.name : 'Upload degree certificate'}</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      hidden
                      onChange={(e) => setCertificate(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? role === 'doctor' && !demoMode
                  ? 'Verifying Certificate...'
                  : 'Creating Account...'
                : 'Sign Up'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
