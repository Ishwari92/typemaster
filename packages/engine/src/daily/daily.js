import { replayTest } from '../analytics/keystrokes.js';
import { BACKSPACE, DELETE_WORD, separatorKey } from '../core/typingEngine.js';

/*
 * The daily challenge: one text per calendar day, the same for everybody. Days
 * follow the player's own calendar, so a new one starts at their midnight.
 */
const DAY_MS = 86_400_000;
const FIRST_DAY = Date.UTC(2027, 0, 1);
export const GRID_SIZE = 8;

/** Number of the challenge on a date: 1 on the first day, 1 January 2027. */
export const dayNumber = (date) =>
  Math.max(1, Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_DAY) / DAY_MS) + 1);

/** Sunday is 0, as in Date. */
export const weekdayOf = (day) => new Date(FIRST_DAY + (day - 1) * DAY_MS).getUTCDay();

export const msUntilNextDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime() - date.getTime();

/** Days played in a row. Today counts once played; until then the streak of yesterday still stands. */
export function dailyStreak(days, today) {
  const played = [...new Set(days)].filter((day) => day <= today).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let previous = null;
  for (const day of played) {
    run = day - 1 === previous ? run + 1 : 1;
    previous = day;
    best = Math.max(best, run);
  }
  return { current: previous !== null && previous >= today - 1 ? run : 0, best };
}

/**
 * Sums up a finished test in squares, each for a stretch of the text:
 * 0 without a wrong key, 1 with one, 2 with more. Corrected mistakes count too.
 */
export function mistakeGrid(test, size = GRID_SIZE) {
  const squares = new Array(Math.min(size, test.words.length)).fill(0);
  replayTest(test, (state, ms, input) => {
    if (input === BACKSPACE || input === DELETE_WORD) return;
    const index = state.typed.length - 1;
    const expected = test.words[index][state.typed[index].length] ?? separatorKey(state, index);
    if (input !== expected) squares[Math.floor((index * squares.length) / test.words.length)] += 1;
  });
  return squares.map((mistakes) => Math.min(mistakes, 2));
}
