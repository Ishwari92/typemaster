import { isBetter } from '../scoring/calculations.js';

/** A day counts towards a streak once it has a test at least this long. */
export const STREAK_MIN_MS = 15000;

/** Fewer full seconds than this say nothing about how steady the typing was. */
const MIN_SAMPLES = 5;

/**
 * 100 x (1 - standard deviation / mean) of raw WPM per second, kept within
 * 0-100. Null when the test was too short to judge.
 */
export function calculateConsistency(samples) {
  if (samples.length < MIN_SAMPLES) return null;
  const mean = samples.reduce((sum, v) => sum + v, 0) / samples.length;
  if (mean === 0) return null;
  const variance = samples.reduce((sum, v) => sum + (v - mean) ** 2, 0) / samples.length;
  return Math.max(0, 100 * (1 - Math.sqrt(variance) / mean));
}

/** Mean of the values that exist, or null. */
export function averageOf(results, key) {
  const values = results.map((r) => r[key]).filter(Number.isFinite);
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
}

/*
 * Periods are local calendar days, weeks starting on Monday, and months. They
 * are stepped with Date fields, not milliseconds, so clock changes can't shift them.
 */
export function shiftPeriod(start, period, steps) {
  const d = new Date(start);
  if (period === 'month') return new Date(d.getFullYear(), d.getMonth() + steps, 1).getTime();
  const days = period === 'week' ? steps * 7 : steps;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

export function periodStart(time, period) {
  const d = new Date(time);
  if (period === 'month') return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const sinceMonday = period === 'week' ? (d.getDay() + 6) % 7 : 0;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - sinceMonday).getTime();
}

function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (groups.has(key)) groups.get(key).push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

const summarizeGroup = (start, results) => ({
  start,
  count: results.length,
  timeMs: results.reduce((sum, r) => sum + r.durationMs, 0),
  wpm: averageOf(results, 'wpm'),
  rawWpm: averageOf(results, 'rawWpm'),
  accuracy: averageOf(results, 'accuracy'),
  consistency: averageOf(results, 'consistency'),
});

/**
 * The latest `limit` periods up to `now`, oldest first. Periods without a test
 * have a count of 0 and null averages; those before the first test are left out.
 */
export function summarizePeriods(history, period, limit, now) {
  const groups = groupBy(history, (r) => periodStart(r.completedAt, period));
  const series = [];
  const current = periodStart(now, period);
  for (let back = limit - 1; back >= 0; back -= 1) {
    const start = shiftPeriod(current, period, -back);
    if (groups.has(start) || series.length > 0) series.push(summarizeGroup(start, groups.get(start) ?? []));
  }
  return series;
}

/** Every day of the latest `weeks` weeks, from a Monday up to `now`. */
export function practiceCalendar(history, weeks, now) {
  const groups = groupBy(history, (r) => periodStart(r.completedAt, 'day'));
  const today = periodStart(now, 'day');
  const days = [];
  let day = shiftPeriod(periodStart(now, 'week'), 'week', 1 - weeks);
  for (; day <= today; day = shiftPeriod(day, 'day', 1)) {
    const results = groups.get(day) ?? [];
    days.push({ start: day, count: results.length, timeMs: results.reduce((sum, r) => sum + r.durationMs, 0) });
  }
  return days;
}

/** The current streak survives until the end of a day without practice. */
export function practiceStreaks(history, now) {
  // Rounded because a timed test's length can come out a hair under its limit.
  const long = history.filter((r) => Math.round(r.durationMs) >= STREAK_MIN_MS);
  const days = new Set(long.map((r) => periodStart(r.completedAt, 'day')));
  const lengthEndingOn = (day) => {
    let length = 0;
    for (let d = day; days.has(d); d = shiftPeriod(d, 'day', -1)) length += 1;
    return length;
  };

  let longest = 0;
  for (const day of days) {
    if (!days.has(shiftPeriod(day, 'day', 1))) longest = Math.max(longest, lengthEndingOn(day));
  }
  const today = periodStart(now, 'day');
  return {
    current: lengthEndingOn(days.has(today) ? today : shiftPeriod(today, 'day', -1)),
    longest,
    practicedToday: days.has(today),
  };
}

/** Tests of the same kind are comparable. Defaults cover results from version 1. */
export function testKind(config) {
  const { mode, amount, punctuation, numbers, language = 'en', difficulty = 'medium' } = config;
  if (mode === 'code') return `code ${config.codeLanguage}`;
  if (mode === 'custom' || mode === 'daily') return mode;
  if (mode === 'quote' || mode === 'weak') return `${mode} ${language}`;
  const expert = difficulty === 'expert'; // implies punctuation and numbers
  return [mode, amount, language, difficulty, expert || !!punctuation, expert || !!numbers].join(' ');
}

/** The best result for each kind of test, most practised first. */
export function personalBests(history) {
  return [...groupBy(history, (r) => testKind(r.config))]
    .map(([kind, results]) => ({
      kind,
      count: results.length,
      best: results.reduce((top, r) => (isBetter(r, top) ? r : top)),
    }))
    .sort((a, b) => b.count - a.count || b.best.wpm - a.best.wpm);
}
