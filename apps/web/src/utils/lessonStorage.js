import { read, write } from './storage.js';

// Apart from the other storage, so that only the lessons page loads it.
const KEY = 'typemaster:lessons';

/** The best result of each typing lesson, by its id. */
export function loadLessons() {
  const entries = Object.entries(read(KEY) ?? {});
  return Object.fromEntries(entries.filter(([, r]) => Number.isFinite(r?.accuracy) && Number.isFinite(r?.wpm)));
}

/** Keeps the more accurate result, then the faster one. Returns all of them. */
export function saveLesson(id, { accuracy, wpm }) {
  const lessons = loadLessons();
  const old = lessons[id];
  if (old && (old.accuracy > accuracy || (old.accuracy === accuracy && old.wpm >= wpm))) return lessons;
  const next = { ...lessons, [id]: { accuracy, wpm } };
  write(KEY, next);
  return next;
}
