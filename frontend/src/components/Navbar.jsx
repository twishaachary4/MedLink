import { Link } from 'react-router-dom';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 68,
          gap: 16,
        }}
      >
        <Link to="/">
          <Logo />
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
          <a href="/#about" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            About
          </a>
          <a href="/#how-it-works" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            How it works
          </a>
          <a href="/#doctors" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            Clinicians
          </a>
          <a href="/#features" style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            Features
          </a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggle persist={false} />
          {user ? (
            <Link
              to={user.role === 'doctor' ? '/doctor' : '/patient'}
              className="btn btn-primary btn-sm"
            >
              Open Portal
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
