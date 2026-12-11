import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="site-nav-wrap">
      <div className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
        <Link to="/" aria-label="MedLink home">
          <Logo />
        </Link>

        <nav className="site-links" aria-label="Primary">
          <Link to="/#about">About</Link>
          <Link to="/#how-it-works">How it works</Link>
          <Link to="/#doctors">Clinicians</Link>
          <Link to="/#features">Features</Link>
        </nav>

        <div className="site-actions">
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
