import {
  CODE_LANGUAGES, DIFFICULTIES, LANGUAGES, QUOTE_LENGTHS,
} from '@typemaster/content';
import { MAX_TEXT_LENGTH } from '@typemaster/engine';
import { THEMES } from './themes.js';

const KEYS = {
  settings: 'typemaster:settings',
  history: 'typemaster:history',
  config: 'typemaster:config',
  customText: 'typemaster:customText',
  bubbles: 'typemaster:bubbles',
};

export const DURATIONS = [15, 30, 60, 120, 300];
export const WORD_COUNTS = [10, 25, 50, 100];
export const CARET_STYLES = ['line', 'block', 'underline'];
export const FONT_SIZE = { min: 18, max: 40, step: 2 };

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  sound: false,
  caret: 'line',
  fontSize: 26,
  showWpm: true,
  showAccuracy: true,
};

export const DEFAULT_CONFIG = {
  mode: 'time',
  amount: 30,
  punctuation: false,
  numbers: false,
  language: 'en',
  difficulty: 'medium',
  quoteLength: 'any',
  codeLanguage: 'javascript',
};

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null; // unavailable storage or corrupt JSON
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // private mode or quota exceeded: the app keeps working in memory
  }
}

const bool = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
const oneOf = (value, options, fallback) => (options.includes(value) ? value : fallback);

export function sanitizeSettings(raw) {
  const s = raw ?? {};
  const d = DEFAULT_SETTINGS;
  return {
    theme: oneOf(s.theme, Object.keys(THEMES), d.theme),
    sound: bool(s.sound, d.sound),
    caret: oneOf(s.caret, CARET_STYLES, d.caret),
    fontSize: Number.isFinite(s.fontSize)
      ? Math.min(FONT_SIZE.max, Math.max(FONT_SIZE.min, s.fontSize))
      : d.fontSize,
    showWpm: bool(s.showWpm, d.showWpm),
    showAccuracy: bool(s.showAccuracy, d.showAccuracy),
  };
}

export function sanitizeConfig(raw) {
  const c = raw ?? {};
  const d = DEFAULT_CONFIG;
  const valid =
    (c.mode === 'time' && DURATIONS.includes(c.amount)) ||
    (c.mode === 'words' && WORD_COUNTS.includes(c.amount)) ||
    ['quote', 'code', 'custom'].includes(c.mode);
  return {
    mode: valid ? c.mode : d.mode,
    amount: valid && Number.isFinite(c.amount) ? c.amount : d.amount,
    punctuation: bool(c.punctuation, false),
    numbers: bool(c.numbers, false),
    language: oneOf(c.language, Object.keys(LANGUAGES), d.language),
    difficulty: oneOf(c.difficulty, Object.keys(DIFFICULTIES), d.difficulty),
    quoteLength: oneOf(c.quoteLength, Object.keys(QUOTE_LENGTHS), d.quoteLength),
    codeLanguage: oneOf(c.codeLanguage, Object.keys(CODE_LANGUAGES), d.codeLanguage),
  };
}

const RESULT_NUMBERS = [
  'completedAt', 'correct', 'incorrect', 'total', 'durationMs', 'wpm', 'rawWpm', 'accuracy',
];

export function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (r) => r && typeof r.id === 'string' && r.config && RESULT_NUMBERS.every((k) => Number.isFinite(r[k])),
  );
}

export const loadSettings = () => sanitizeSettings(read(KEYS.settings));
export const saveSettings = (settings) => write(KEYS.settings, settings);

export function loadCustomText() {
  const text = read(KEYS.customText);
  return typeof text === 'string' ? text.slice(0, MAX_TEXT_LENGTH) : '';
}
export const saveCustomText = (text) => write(KEYS.customText, text);

/** The bubble game's setup, and the best score for each language and difficulty. */
export function loadBubbles() {
  const raw = read(KEYS.bubbles) ?? {};
  const best = Object.entries(raw.best ?? {}).filter(([, score]) => Number.isFinite(score));
  return {
    language: oneOf(raw.language, Object.keys(LANGUAGES), 'en'),
    difficulty: oneOf(raw.difficulty, Object.keys(DIFFICULTIES), 'easy'),
    best: Object.fromEntries(best),
  };
}
export const saveBubbles = (bubbles) => write(KEYS.bubbles, bubbles);

/** Custom mode without its text would leave nothing to type. */
export function loadConfig() {
  const config = sanitizeConfig(read(KEYS.config));
  return config.mode === 'custom' && !loadCustomText() ? { ...DEFAULT_CONFIG } : config;
}
export const saveConfig = (config) => write(KEYS.config, config);

/*
 * Version 1 kept history here. It now lives in IndexedDB (see historyStore.js),
 * which falls back to these functions when IndexedDB is unavailable.
 */
export const loadLegacyHistory = () => sanitizeHistory(read(KEYS.history));
export const saveLegacyHistory = (history) => write(KEYS.history, history);

export function removeLegacyHistory() {
  try {
    localStorage.removeItem(KEYS.history);
  } catch {
    // Storage is blocked, so there is nothing to remove.
  }
}
