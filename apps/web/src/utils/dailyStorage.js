import { read, write } from './storage.js';

// Apart from the other storage, so that only the daily challenge loads it.
const KEY = 'typemaster:daily';

const isResult = (r) => Number.isFinite(r?.wpm) && Number.isFinite(r?.accuracy) && Array.isArray(r?.grid);

/** The counted result of each day played, by the day's number. */
export function loadDaily() {
  return Object.fromEntries(Object.entries(read(KEY) ?? {}).filter(([day, r]) => Number(day) >= 1 && isResult(r)));
}

/** Only the first result of a day counts. Returns all of them. */
export function saveDaily(day, { wpm, accuracy, grid }) {
  const results = loadDaily();
  if (results[day]) return results;
  const next = { ...results, [day]: { wpm, accuracy, grid } };
  write(KEY, next);
  return next;
}
