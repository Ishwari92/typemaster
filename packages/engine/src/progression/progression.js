import { STREAK_MIN_MS, periodStart, shiftPeriod } from '../analytics/progress.js';

/*
 * XP, level and badges are worked out from the test history, never stored.
 * They can't drift from it or be awarded twice, and a server can repeat the
 * sums to check them.
 */

export const DAILY_XP_CAP = 3000;

const DIFFICULTY_FACTORS = { easy: 0.8, medium: 1, hard: 1.25, expert: 1.5 };
const CODE_FACTOR = 1.25;

function difficultyFactor({ mode, difficulty = 'medium' }) {
  if (mode === 'code') return CODE_FACTOR;
  // Quotes and custom text keep the last word difficulty in their config, but don't use it.
  return mode === 'time' || mode === 'words' ? DIFFICULTY_FACTORS[difficulty] : 1;
}

/** Words typed correctly x accuracy squared x difficulty, before the daily cap. */
export function calculateXp({ correct, accuracy, config }) {
  return Math.round((correct / 5) * (accuracy / 100) ** 2 * difficultyFactor(config));
}

/** Total XP needed to reach a level. Everyone starts at level 1. */
export const xpForLevel = (level) => (level <= 1 ? 0 : Math.ceil(100 * level ** 1.5));

export function levelForXp(xp) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  return level;
}

const isLong = (result) => Math.round(result.durationMs) >= STREAK_MIN_MS;
const speedBadge = (wpm, name) => ({
  id: `speed-${wpm}`,
  name,
  description: `Reach ${wpm} WPM with 90% accuracy, in 15 seconds or more`,
  target: wpm,
  value: (s) => s.bestWpm,
});

/** `value` reads the running totals below. A badge is earned at its target. */
export const BADGES = [
  { id: 'tests-1', name: 'First steps', description: 'Finish a test', target: 1, value: (s) => s.tests },
  { id: 'tests-50', name: 'Regular', description: 'Finish 50 tests', target: 50, value: (s) => s.tests },
  { id: 'tests-500', name: 'Veteran', description: 'Finish 500 tests', target: 500, value: (s) => s.tests },
  speedBadge(40, 'Up to speed'),
  speedBadge(60, 'Quick'),
  speedBadge(80, 'Fast'),
  speedBadge(100, 'Triple digits'),
  { id: 'flawless', name: 'Flawless', description: 'Make no mistakes in a test of 30 seconds or more', target: 1, value: (s) => s.flawless },
  { id: 'steady', name: 'Steady hands', description: 'Reach 85% consistency in a test of 30 seconds or more', target: 85, value: (s) => s.bestConsistency },
  { id: 'streak-3', name: 'Warmed up', description: 'Practise 3 days in a row', target: 3, value: (s) => s.longestStreak },
  { id: 'streak-7', name: 'Full week', description: 'Practise 7 days in a row', target: 7, value: (s) => s.longestStreak },
  { id: 'streak-30', name: 'Habit', description: 'Practise 30 days in a row', target: 30, value: (s) => s.longestStreak },
  { id: 'hours-1', name: 'One hour in', description: 'Type for 60 minutes in total', target: 60, value: (s) => s.timeMs / 60000 },
  { id: 'hours-10', name: 'Ten hours in', description: 'Type for 600 minutes in total', target: 600, value: (s) => s.timeMs / 60000 },
  { id: 'languages-3', name: 'Polyglot', description: 'Finish tests in 3 languages', target: 3, value: (s) => s.languages.size },
  { id: 'code-3', name: 'Programmer', description: 'Finish code in 3 programming languages', target: 3, value: (s) => s.codeLanguages.size },
  { id: 'expert', name: 'Expert', description: 'Finish an expert test with 95% accuracy', target: 1, value: (s) => s.expert },
];

const HALF_MINUTE_MS = 30000;

function addToTotals(s, result) {
  const { config, durationMs, wpm, accuracy, consistency } = result;
  const { mode, language = 'en', difficulty } = config;
  const halfMinute = Math.round(durationMs) >= HALF_MINUTE_MS;

  s.tests += 1;
  s.timeMs += durationMs;
  if (isLong(result) && accuracy >= 90) s.bestWpm = Math.max(s.bestWpm, wpm);
  if (halfMinute && accuracy === 100) s.flawless = 1;
  if (halfMinute && Number.isFinite(consistency)) s.bestConsistency = Math.max(s.bestConsistency, consistency);
  if (mode === 'code') s.codeLanguages.add(config.codeLanguage);
  else if (mode !== 'custom') s.languages.add(language);
  if ((mode === 'time' || mode === 'words') && difficulty === 'expert' && accuracy >= 95) s.expert = 1;

  const day = periodStart(result.completedAt, 'day');
  if (isLong(result) && day !== s.streakDay) {
    s.streak = s.streakDay !== null && day === shiftPeriod(s.streakDay, 'day', 1) ? s.streak + 1 : 1;
    s.streakDay = day;
    s.longestStreak = Math.max(s.longestStreak, s.streak);
  }
}

/**
 * `history` must run from oldest to newest.
 * awards: XP per result id. badges: every badge, with earnedAt null until earned.
 */
export function summarizeProgression(history) {
  const totals = {
    tests: 0, timeMs: 0, bestWpm: 0, flawless: 0, bestConsistency: 0, expert: 0,
    languages: new Set(), codeLanguages: new Set(),
    streakDay: null, streak: 0, longestStreak: 0,
  };
  const earnedAt = new Map();
  const awards = new Map();
  const xpByDay = new Map();
  let xp = 0;

  for (const result of history) {
    const day = periodStart(result.completedAt, 'day');
    const today = xpByDay.get(day) ?? 0;
    const award = Math.min(calculateXp(result), DAILY_XP_CAP - today);
    awards.set(result.id, award);
    xpByDay.set(day, today + award);
    xp += award;

    addToTotals(totals, result);
    for (const badge of BADGES) {
      if (!earnedAt.has(badge.id) && badge.value(totals) >= badge.target) earnedAt.set(badge.id, result.completedAt);
    }
  }

  const level = levelForXp(xp);
  return {
    xp,
    level,
    levelStart: xpForLevel(level),
    nextLevelAt: xpForLevel(level + 1),
    xpByDay,
    awards,
    badges: BADGES.map(({ id, name, description, target, value }) => ({
      id, name, description, target, value: Math.min(value(totals), target), earnedAt: earnedAt.get(id) ?? null,
    })),
  };
}

/** What the test `id` added: XP, a new level if it reached one, and new badges. */
export function progressFrom(history, id) {
  const index = history.findIndex((r) => r.id === id);
  if (index < 0) return null;
  const before = summarizeProgression(history.slice(0, index));
  const after = summarizeProgression(history.slice(0, index + 1));
  return {
    xp: after.awards.get(id),
    capped: after.awards.get(id) < calculateXp(history[index]),
    level: after.level > before.level ? after.level : null,
    badges: after.badges.filter((b, i) => b.earnedAt !== null && before.badges[i].earnedAt === null),
  };
}
