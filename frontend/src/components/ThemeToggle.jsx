import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ persist = true }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      onClick={() => toggleTheme(persist)}
      aria-label="Toggle theme"
      title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
    >
      {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
    </button>
  );
}
