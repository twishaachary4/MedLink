import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Inbox,
  FilePlus2,
  Stethoscope,
  Send,
  UserCircle,
  Menu,
  X,
} from 'lucide-react';
import Logo from '../../components/Logo';
import ThemeToggle from '../../components/ThemeToggle';
import AddDocumentModal from '../../components/AddDocumentModal';
import { useAuth } from '../../context/AuthContext';

export default function PatientLayout() {
  const { user } = useAuth();
  const [addOpen, setAddOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  const navItems = [
    { to: '/patient', label: 'Home', icon: Home, end: true },
    { to: '/patient/inbox', label: 'Inbox', icon: Inbox },
    { to: '/patient/doctors-visited', label: 'Doctors Visited', icon: Stethoscope },
    { to: '/patient/send', label: 'Send to Doctor', icon: Send },
    { to: '/patient/profile', label: 'Profile', icon: UserCircle },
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
              Patient Portal · {user?.name}
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink
              to="/patient"
              end
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Home size={18} />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/patient/inbox"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Inbox size={18} />
              <span>Inbox</span>
            </NavLink>

            <button
              type="button"
              className="sidebar-link"
              onClick={() => {
                setSidebarOpen(false);
                setAddOpen(true);
              }}
            >
              <FilePlus2 size={18} />
              <span>Add Document</span>
            </button>

            {navItems.slice(2).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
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
        <Outlet context={{ refreshKey, openAddModal: () => setAddOpen(true) }} />
      </main>

      <AddDocumentModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={() => {
          setRefreshKey((k) => k + 1);
          navigate('/patient');
        }}
      />
    </div>
  );
}
