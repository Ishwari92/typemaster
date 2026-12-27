const KEYS = {
  settings: 'typemaster:settings',
  history: 'typemaster:history',
  config: 'typemaster:config',
};

export const DURATIONS = [15, 30, 60, 120];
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

export const DEFAULT_CONFIG = { mode: 'time', amount: 30, punctuation: false, numbers: false };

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
    theme: oneOf(s.theme, ['dark', 'light'], d.theme),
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
  const valid =
    (c.mode === 'time' && DURATIONS.includes(c.amount)) ||
    (c.mode === 'words' && WORD_COUNTS.includes(c.amount));
  return {
    mode: valid ? c.mode : DEFAULT_CONFIG.mode,
    amount: valid ? c.amount : DEFAULT_CONFIG.amount,
    punctuation: bool(c.punctuation, false),
    numbers: bool(c.numbers, false),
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

export const loadConfig = () => sanitizeConfig(read(KEYS.config));
export const saveConfig = (config) => write(KEYS.config, config);

/** Oldest first. */
export const loadHistory = () => sanitizeHistory(read(KEYS.history));

/** Re-reads storage first, so results from another open tab aren't lost. */
export function addResult(result) {
  const history = loadHistory();
  if (history.some((r) => r.id === result.id)) return history;
  const next = [...history, result];
  write(KEYS.history, next);
  return next;
}

export function clearHistory() {
  write(KEYS.history, []);
  return [];
}
