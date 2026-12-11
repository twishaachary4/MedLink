import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/ThemeToggle';

export default function PatientProfile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    const data = await apiFetch('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    });
    updateUser(data.user);
    setProfileMsg('Profile updated.');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    if (newPassword.length > 6 || newPassword.length < 1) {
      setPwdMsg('Password must be 1 to 6 characters.');
      return;
    }
    try {
      const data = await apiFetch('/api/profile/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      updateUser({ ...user, passwordChangedAt: data.passwordChangedAt });
      setCurrentPassword('');
      setNewPassword('');
      setPwdMsg('Password updated.');
    } catch (err) {
      setPwdMsg(err.message);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteErr('');
    try {
      await apiFetch('/api/profile', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePassword }),
      });
      logout();
      navigate('/');
    } catch (err) {
      setDeleteErr(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Patient Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Manage your personal details, theme, password, and account.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Personal Information</h3>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--accent)' }}>{profileMsg}</span>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Profile
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 6 }}>Change Password</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Last changed:{' '}
            {user?.passwordChangedAt
              ? new Date(user.passwordChangedAt).toLocaleString()
              : 'On account creation'}
          </p>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid-2">
              <div>
                <label className="label">Current Password</label>
                <input
                  type="password"
                  className="input"
                  maxLength={6}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label">New Password (max 6 chars)</label>
                <input
                  type="password"
                  className="input"
                  maxLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{pwdMsg}</span>
              <button type="submit" className="btn btn-secondary btn-sm">
                Update Password
              </button>
            </div>
          </form>
        </div>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Appearance &amp; Session</h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Your light or dark theme preference is remembered across logins.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <ThemeToggle />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>

        <div className="card" style={{ borderColor: 'rgba(184, 74, 74, 0.35)' }}>
          <h3 style={{ color: 'var(--danger)', marginBottom: 6 }}>Delete Account</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Warning: Deleting your account permanently removes all your reports, stored PDF files,
            active shares, and inbox messages.
          </p>
          {!deleteOpen ? (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={15} />
              Delete My Account
            </button>
          ) : (
            <form onSubmit={handleDeleteAccount} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="password"
                className="input"
                maxLength={6}
                placeholder="Enter your password to confirm deletion"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                required
              />
              {deleteErr && <span style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{deleteErr}</span>}
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger btn-sm">
                  Confirm Permanent Delete
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
