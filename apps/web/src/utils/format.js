import { CODE_LANGUAGES, DIFFICULTIES, LANGUAGES } from '@typemaster/content';

const KEY_NAMES = { ' ': 'Space', '\n': 'Enter' };
export const keyName = (char) => KEY_NAMES[char] ?? char;

export const formatAccuracy = (value) => `${Number(value.toFixed(1))}%`;

export function formatDuration(ms) {
  return `${Number((ms / 1000).toFixed(1))}s`;
}

/** Total practice, to the minute once there is one. */
export function formatPracticeTime(ms) {
  const minutes = Math.round(ms / 60000);
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

const SHORT_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const LONG_DATE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const SHORT_MONTH = new Intl.DateTimeFormat(undefined, { month: 'short' });
const LONG_MONTH = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });

/** Names a day, week (by its first day) or month; `long` includes the year. */
export function formatPeriod(start, period, long = false) {
  if (period === 'month') return (long ? LONG_MONTH : SHORT_MONTH).format(start);
  return (long ? LONG_DATE : SHORT_DATE).format(start);
}

/** Results saved before modes and languages existed have only the first four fields. */
export function describeConfig(config) {
  const { mode, amount, punctuation, numbers, language = 'en', difficulty = 'medium' } = config;
  const inLanguage = language !== 'en' && LANGUAGES[language];
  if (mode === 'code') return `${CODE_LANGUAGES[config.codeLanguage]} code`;
  if (mode === 'custom') return 'Custom text';
  if (mode === 'daily') return 'Daily challenge';
  if (mode === 'weak') return ['Weak keys', inLanguage].filter(Boolean).join(', ');
  if (mode === 'quote') return ['Quote', inLanguage].filter(Boolean).join(', ');

  const expert = difficulty === 'expert'; // implies punctuation and numbers
  return [
    `${amount} ${mode === 'time' ? 'seconds' : 'words'}`,
    inLanguage,
    difficulty !== 'medium' && DIFFICULTIES[difficulty].toLowerCase(),
    punctuation && !expert && 'punctuation',
    numbers && !expert && 'numbers',
  ]
    .filter(Boolean)
    .join(', ');
}
