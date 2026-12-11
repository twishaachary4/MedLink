import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Trash2, Upload } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/ThemeToggle';

export default function DoctorProfile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || '');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    const data = await apiFetch('/api/profile/avatar', { method: 'POST', body: fd });
    updateUser(data.user);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    const data = await apiFetch('/api/profile', {
      method: 'PUT',
      body: JSON.stringify({ username, name, email, department, bio }),
    });
    updateUser(data.user);
    setProfileMsg('Doctor profile updated.');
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
      <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Doctor Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
        Update your profile picture, clinical details, password, and theme.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'var(--primary)',
              color: 'var(--primary-contrast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              fontWeight: 700,
              overflow: 'hidden',
            }}
          >
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              user?.name?.slice(0, 2).toUpperCase()
            )}
          </div>
          <div>
            <h3 style={{ marginBottom: 6 }}>Profile Picture</h3>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Upload Photo
              <input type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={handleAvatarUpload} />
            </label>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Clinician Details</h3>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid-2">
              <div>
                <label className="label">Username</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid-2">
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
              <div>
                <label className="label">Department</label>
                <input
                  className="input"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Clinical Bio</label>
              <textarea
                className="textarea"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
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
              Theme choice is saved to your account.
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
            Permanently delete your clinician account and associated case records.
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
