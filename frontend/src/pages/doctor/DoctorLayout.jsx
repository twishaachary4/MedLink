import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  Home,
  Users,
  BrainCircuit,
  ClipboardCheck,
  UserCircle,
  Menu,
  X,
} from 'lucide-react';
import Logo from '../../components/Logo';
import ThemeToggle from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export default function DoctorLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/doctor', label: 'Home', icon: Home, end: true },
    { to: '/doctor/patients', label: 'Patients', icon: Users },
    { to: '/doctor/screening', label: 'AI Screening', icon: BrainCircuit },
    { to: '/doctor/review-queue', label: 'Review Queue', icon: ClipboardCheck },
    { to: '/doctor/profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="portal-shell">
      <div className="mobile-topbar">
        <Logo size={28} />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setSidebarOpen((v) => !v)}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div style={{ padding: '0 8px' }}>
            <Logo />
            <div style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Doctor Portal · {user?.name}
            </div>
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div style={{ padding: '12px 8px 0', borderTop: '1px solid var(--border)' }}>
          <ThemeToggle />
        </div>
      </aside>

      <main className="portal-main">
        <Outlet />
      </main>
    </div>
  );
}
