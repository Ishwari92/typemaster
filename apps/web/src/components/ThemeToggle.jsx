import { Moon, Sun } from 'lucide-react';
import { THEMES } from '../utils/themes.js';

export default function ThemeToggle({ theme, onChange }) {
  const isDark = THEMES[theme].base === 'dark';
  const next = isDark ? 'light' : 'dark';
  const Icon = isDark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => onChange(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="grid size-11 place-items-center rounded-md text-muted transition-colors hover:text-text"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
