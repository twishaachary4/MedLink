import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medlink_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  useEffect(() => {
    const token = localStorage.getItem('medlink_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/api/profile')
      .then((data) => {
        setUser(data.user);
        localStorage.setItem('medlink_user', JSON.stringify(data.user));
        if (data.user.theme) setTheme(data.user.theme, false);
      })
      .catch(() => {
        localStorage.removeItem('medlink_token');
        localStorage.removeItem('medlink_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const loginSuccess = (token, userData) => {
    localStorage.setItem('medlink_token', token);
    localStorage.setItem('medlink_user', JSON.stringify(userData));
    setUser(userData);
    if (userData.theme) setTheme(userData.theme, false);
  };

  const updateUser = (userData) => {
    localStorage.setItem('medlink_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('medlink_token');
    localStorage.removeItem('medlink_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginSuccess, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
