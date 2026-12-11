import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('medlink_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('medlink_theme', theme);
  }, [theme]);

  const setTheme = async (nextTheme, persistToServer = false) => {
    setThemeState(nextTheme);
    if (persistToServer && localStorage.getItem('medlink_token')) {
      try {
        await apiFetch('/api/profile/theme', {
          method: 'PUT',
          body: JSON.stringify({ theme: nextTheme }),
        });
      } catch {
        // Ignore if unauthenticated
      }
    }
  };

  const toggleTheme = (persistToServer = true) => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next, persistToServer);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
