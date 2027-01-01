import { calculateAccuracy } from '../scoring/calculations.js';

/*
 * The ghost race. A ghost is a finished run: the number its words were picked
 * with, and the time each word was finished. It fits in a link, so a friend can
 * race the same words.
 */
export const RACE_WORDS = 20;
const CHARS_PER_WORD = 5;
const MAX_WPM = 350; // faster than anyone types, so the link was made up
const UNIT_MS = 10;

/** The same words for the same seed, on every device. */
export function raceText(seed, wordList) {
  let state = seed >>> 0;
  const random = () => {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const words = [];
  while (words.length < RACE_WORDS) {
    const word = wordList[Math.floor(random() * wordList.length)];
    if (word !== words.at(-1)) words.push(word);
  }
  return words.join(' ');
}

export const newRaceSeed = (random = Math.random) => Math.floor(random() * 2 ** 32);

export const createRace = (text) => ({ text, index: 0, startedAt: null, times: [], incorrect: 0, finished: false });

/** One key. A wrong one doesn't move you on. The clock starts on the first right one. */
export function pressRaceKey(race, char, now) {
  if (race.finished) return race;
  if (char !== race.text[race.index]) return race.startedAt === null ? race : { ...race, incorrect: race.incorrect + 1 };
  const startedAt = race.startedAt ?? now;
  const index = race.index + 1;
  const finished = index === race.text.length;
  const times = finished || race.text[index] === ' ' ? [...race.times, now - startedAt] : race.times;
  return { ...race, startedAt, index, times, finished };
}

export const raceWpm = (text, ms) => text.length / CHARS_PER_WORD / (ms / 60_000);
export const raceAccuracy = ({ index, incorrect }) => calculateAccuracy(index, index + incorrect);

/** A ghost that keeps one speed all the way. */
export function paceGhost(wpm, text) {
  const msPerChar = 60_000 / (wpm * CHARS_PER_WORD);
  let chars = -1; // no space before the first word
  return text.split(' ').map((word) => (chars += word.length + 1) * msPerChar);
}

/** How much of the race a ghost has behind it after `ms`, from 0 to 1. */
export function ghostProgress(times, ms) {
  const done = times.findIndex((time) => time > ms);
  if (done === -1) return 1;
  const from = done === 0 ? 0 : times[done - 1];
  return (done + Math.max(0, ms - from) / (times[done] - from)) / times.length;
}

export const encodeRace = ({ seed, times }) =>
  [seed, ...times.map((time, i) => Math.max(1, Math.round(time / UNIT_MS) - Math.round((times[i - 1] ?? 0) / UNIT_MS)))]
    .map((n) => n.toString(36))
    .join('.');

/** Anyone can write a link, so anything that can't be a real run gives null. */
export function decodeRace(code, wordList) {
  const parts = code.split('.');
  if (parts.length !== RACE_WORDS + 1 || !parts.every((part) => /^[0-9a-z]{1,7}$/.test(part))) return null;
  const [seed, ...steps] = parts.map((part) => parseInt(part, 36));
  if (seed >= 2 ** 32 || steps.some((step) => step < 1)) return null;
  let sum = 0;
  const times = steps.map((step) => (sum += step) * UNIT_MS);
  return raceWpm(raceText(seed, wordList), times.at(-1)) > MAX_WPM ? null : { seed, times };
}
