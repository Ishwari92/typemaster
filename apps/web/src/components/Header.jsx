import { CalendarCheck, ChartLine, Gamepad2, GraduationCap, House, Keyboard, Settings as SettingsIcon, Trophy } from 'lucide-react';
import { sectionOf } from '../site/pages.js';
import ThemeToggle from './ThemeToggle.jsx';

const LINKS = [
  { path: '/', label: 'Home', icon: House },
  { path: '/test', label: 'Test', icon: Keyboard },
  { path: '/daily-typing-challenge', label: 'Daily', icon: CalendarCheck, className: 'max-md:hidden' },
  { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/statistics', label: 'Statistics', icon: ChartLine },
  // Phones have no room for more. There these are on the home page and in the footer.
  { path: '/typing-lessons', label: 'Lessons', icon: GraduationCap, className: 'max-lg:hidden' },
  { path: '/typing-games', label: 'Games', icon: Gamepad2, className: 'max-md:hidden' },
];

export default function Header({ path, level, theme, onThemeChange, onOpenSettings }) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 pt-4 sm:pt-6">
      <a href="/" className="flex items-center gap-1 text-xl font-bold tracking-tight">
        TypeMaster
        <span className="h-5 w-1 rounded-[1px] bg-accent" aria-hidden="true" />
      </a>
      <nav
        aria-label="Main"
        className="order-last flex w-full justify-between sm:order-none sm:w-auto sm:flex-1 sm:justify-start"
      >
        {LINKS.map(({ path: target, label, icon: Icon, className = '' }) => (
          <a
            key={target}
            href={target}
            aria-current={path === target ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-md text-sm font-medium transition-colors sm:px-2.5 ${className} ${
              path === target || sectionOf(path) === target ? 'text-accent' : 'text-muted hover:text-text'
            }`}
          >
            <Icon size={16} aria-hidden="true" className="hidden lg:block" />
            {label}
          </a>
        ))}
      </nav>
      <div className="-mr-3 ml-auto flex items-center">
        {/* Keeps its place while the history loads, so nothing moves. */}
        <a
          href="/level"
          aria-current={path === '/level' ? 'page' : undefined}
          className={`flex min-h-11 items-center px-2 text-sm font-medium transition-colors ${level === null ? 'invisible' : ''} ${path === '/level' ? 'text-accent' : 'text-muted hover:text-text'}`}
        >
          Level {level ?? 1}
        </a>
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
