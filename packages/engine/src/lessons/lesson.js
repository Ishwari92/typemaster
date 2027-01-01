import { calculateWpm } from '../scoring/calculations.js';

/*
 * A typing lesson. Unlike a test, it waits for the right key: a wrong one is
 * noted and the same character is asked for again. Times arrive with each key.
 */
export const LESSON_PASS = 90; // accuracy, in percent
const MAX_GAP_MS = 3000; // a longer break is a pause, not typing

/** `lines` are typed one after the other, with a space between them. */
export function createLesson(lines) {
  return {
    lines: lines.map((line, i) => (i < lines.length - 1 ? `${line} ` : line)),
    line: 0,
    index: 0,
    wrong: null, // the wrong key just pressed, until the right one comes
    missed: false, // whether the current character has been missed
    typed: 0,
    misses: {}, // { character: how often its first try was wrong }
    activeMs: 0,
    lastAt: null,
    finished: false,
  };
}

export const expectedChar = ({ lines, line, index, finished }) => (finished ? null : lines[line][index]);

export function pressLessonKey(state, char, now) {
  if (state.finished) return state;
  const expected = expectedChar(state);
  const timed = {
    ...state,
    activeMs: state.activeMs + (state.lastAt === null ? 0 : Math.min(now - state.lastAt, MAX_GAP_MS)),
    lastAt: now,
  };

  if (char !== expected) {
    const misses = state.missed ? state.misses : { ...state.misses, [expected]: (state.misses[expected] ?? 0) + 1 };
    return { ...timed, wrong: char, missed: true, misses };
  }

  const next = { ...timed, wrong: null, missed: false, typed: state.typed + 1 };
  if (state.index + 1 < state.lines[state.line].length) return { ...next, index: state.index + 1 };
  if (state.line + 1 < state.lines.length) return { ...next, line: state.line + 1, index: 0 };
  return { ...next, finished: true };
}

/** Accuracy is the share of characters that were right at the first try. */
export function summarizeLesson({ typed, misses, activeMs }) {
  const missed = Object.values(misses).reduce((sum, n) => sum + n, 0);
  const accuracy = typed === 0 ? 0 : ((typed - Math.min(missed, typed)) / typed) * 100;
  return {
    accuracy,
    passed: accuracy >= LESSON_PASS,
    wpm: calculateWpm(typed, activeMs),
    missedKeys: Object.entries(misses)
      .sort((a, b) => b[1] - a[1])
      .map(([key]) => key),
  };
}
