import { ChartLine, House, Keyboard, Settings as SettingsIcon, Trophy } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';

const LINKS = [
  { route: 'home', label: 'Home', icon: House },
  { route: 'test', label: 'Typing Test', icon: Keyboard },
  { route: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { route: 'statistics', label: 'Statistics', icon: ChartLine },
];

export default function Header({ route, level, theme, onThemeChange, onOpenSettings }) {
  return (
    <header className="flex flex-wrap items-center gap-x-8 pt-4 sm:pt-6">
      <a href="#/home" className="flex items-center gap-1 text-xl font-bold tracking-tight">
        TypeMaster
        <span className="h-5 w-1 rounded-[1px] bg-accent" aria-hidden="true" />
      </a>
      <nav
        aria-label="Main"
        className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:flex-1 sm:justify-start sm:gap-1"
      >
        {LINKS.map(({ route: target, label, icon: Icon }) => (
          <a
            key={target}
            href={`#/${target}`}
            aria-current={route === target ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-md text-sm font-medium transition-colors sm:px-3 ${
              route === target ? 'text-accent' : 'text-muted hover:text-text'
            }`}
          >
            <Icon size={16} aria-hidden="true" className="hidden md:block" />
            {label}
          </a>
        ))}
      </nav>
      <div className="-mr-3 ml-auto flex items-center">
        {level !== null && (
          <a
            href="#/level"
            aria-current={route === 'level' ? 'page' : undefined}
            className={`flex min-h-11 items-center px-2 text-sm font-medium transition-colors ${route === 'level' ? 'text-accent' : 'text-muted hover:text-text'}`}
          >
            Level {level}
          </a>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="grid size-11 place-items-center rounded-md text-muted transition-colors hover:text-text"
        >
          <SettingsIcon size={20} aria-hidden="true" />
        </button>
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}
