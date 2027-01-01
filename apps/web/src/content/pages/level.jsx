import {
  CalendarCheck, CalendarDays, CalendarRange, Code, Clock, Footprints, Gauge, Hourglass, Languages, Lock, Medal, Repeat, Rocket, Sparkles, Star, Target, Trophy, Zap,
} from 'lucide-react';
import { DAILY_XP_CAP, periodStart, practiceStreaks } from '@typemaster/engine';
import { useState } from 'react';
import { formatPeriod } from '../../utils/format.js';
import { THEMES, isUnlocked } from '../../utils/themes.js';

const ICONS = {
  'tests-1': Footprints, 'tests-50': Repeat, 'tests-500': Medal,
  'speed-40': Gauge, 'speed-60': Zap, 'speed-80': Rocket, 'speed-100': Trophy,
  flawless: Sparkles, steady: Target,
  'streak-3': CalendarDays, 'streak-7': CalendarRange, 'streak-30': CalendarCheck,
  'hours-1': Clock, 'hours-10': Hourglass,
  'languages-3': Languages, 'code-3': Code, expert: Star,
};
const number = new Intl.NumberFormat();

function Bar({ label, value, max, className = 'h-2' }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.floor(value)}
      className={`overflow-hidden rounded-full bg-line ${className}`}
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}

function Badge({ badge }) {
  const earned = badge.earnedAt !== null;
  const Icon = ICONS[badge.id];
  return (
    <li className="flex gap-4">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-full border ${earned ? 'border-accent text-accent' : 'border-line text-muted'}`}
      >
        <Icon size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className={`font-medium ${earned ? '' : 'text-muted'}`}>{badge.name}</h3>
        <p className="text-sm text-muted">{badge.description}</p>
        {earned ? (
          <p className="mt-1 text-sm">Earned {formatPeriod(badge.earnedAt, 'day', true)}</p>
        ) : (
          badge.target > 1 && (
            <div className="mt-2 flex items-center gap-3">
              <Bar label={`${badge.name} progress`} value={badge.value} max={badge.target} className="h-1.5 flex-1" />
              <span className="font-mono text-xs text-muted tabular-nums">
                {Math.floor(badge.value)} / {badge.target}
              </span>
            </div>
          )
        )}
      </div>
    </li>
  );
}

function ThemeOption({ id, level, active, onSelect }) {
  const { name, level: needed } = THEMES[id];
  const unlocked = isUnlocked(id, level);
  return (
    <button
      type="button"
      disabled={!unlocked}
      aria-pressed={active}
      onClick={() => onSelect(id)}
      className={`rounded-lg border p-3 text-left transition-colors ${active ? 'border-accent' : 'border-line enabled:hover:border-muted'}`}
    >
      <span data-theme={id} className="flex h-14 items-center gap-1 rounded-md bg-bg px-3 font-mono text-lg text-untyped" aria-hidden="true">
        <span className="text-correct">ty</span>
        <span className="text-wrong">p</span>
        <span className="h-6 w-0.5 bg-accent" />e
      </span>
      <span className="mt-2 block font-medium">{name}</span>
      <span className="flex items-center gap-1.5 text-sm text-muted">
        {!unlocked && <Lock size={13} aria-hidden="true" />}
        {active ? 'In use' : unlocked ? 'Unlocked' : `Unlocks at level ${needed}`}
      </span>
    </button>
  );
}

export default function Level({ history, progression, theme, onThemeChange }) {
  const [now] = useState(Date.now);
  const { xp, level, levelStart, nextLevelAt, xpByDay, badges } = progression;
  const today = xpByDay.get(periodStart(now, 'day')) ?? 0;
  const { current } = practiceStreaks(history, now);
  const earnedCount = badges.filter((b) => b.earnedAt !== null).length;
  // Earned first, newest at the top; the rest keep their order.
  const ordered = [...badges].sort((a, b) => (b.earnedAt ?? 0) - (a.earnedAt ?? 0));

  return (
    <div className="flex animate-rise flex-col gap-14">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Level {level}</h1>
        <div className="mt-5 max-w-xl">
          <Bar label={`Progress to level ${level + 1}`} value={xp - levelStart} max={nextLevelAt - levelStart} />
          <p className="mt-2 flex flex-wrap justify-between gap-x-6 text-sm text-muted">
            <span>{number.format(xp)} XP</span>
            <span>{number.format(nextLevelAt - xp)} XP to level {level + 1}</span>
          </p>
        </div>
        <p className="mt-5">
          {today >= DAILY_XP_CAP
            ? `You've earned today's maximum of ${number.format(DAILY_XP_CAP)} XP.`
            : `${number.format(today)} XP earned today.`}{' '}
          Current streak: {current} {current === 1 ? 'day' : 'days'}.
        </p>
        <p className="mt-1 max-w-prose text-sm text-muted">
          Each word typed correctly is worth up to 1 XP, less when accuracy drops and more for hard tests and code. You can
          earn {number.format(DAILY_XP_CAP)} XP a day.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Badges</h2>
        <p className="text-sm text-muted">{earnedCount} of {badges.length} earned</p>
        <ul className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {ordered.map((badge) => <Badge key={badge.id} badge={badge} />)}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Themes</h2>
        <div role="group" aria-label="Themes" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Object.keys(THEMES).map((id) => (
            <ThemeOption key={id} id={id} level={level} active={theme === id} onSelect={onThemeChange} />
          ))}
        </div>
      </section>
    </div>
  );
}
