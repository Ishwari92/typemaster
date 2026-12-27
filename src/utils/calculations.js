const CHARS_PER_WORD = 5;

/** (chars / 5) / minutes. Returns 0 when no time has elapsed. */
export function calculateWpm(chars, elapsedMs) {
  if (!(elapsedMs > 0)) return 0;
  return chars / CHARS_PER_WORD / (elapsedMs / 60000);
}

/** (correct / total) * 100. Returns 0 when nothing has been typed. */
export function calculateAccuracy(correct, total) {
  if (!(total > 0)) return 0;
  return (correct / total) * 100;
}

export function buildResult({ id, config, correct, incorrect, elapsedMs, completedAt }) {
  const total = correct + incorrect;
  return {
    id,
    completedAt,
    config,
    correct,
    incorrect,
    total,
    durationMs: elapsedMs,
    wpm: calculateWpm(correct, elapsedMs),
    rawWpm: calculateWpm(total, elapsedMs),
    accuracy: calculateAccuracy(correct, total),
  };
}

export function summarize(history) {
  if (history.length === 0) {
    return { count: 0, averageWpm: 0, highestWpm: 0, averageAccuracy: 0, best: null };
  }
  const best = history.reduce((top, r) => (isBetter(r, top) ? r : top));
  const mean = (key) => history.reduce((sum, r) => sum + r[key], 0) / history.length;
  return {
    count: history.length,
    averageWpm: mean('wpm'),
    highestWpm: best.wpm,
    averageAccuracy: mean('accuracy'),
    best,
  };
}

/** Faster wins; equal speed is settled by accuracy. */
export function isBetter(a, b) {
  return a.wpm > b.wpm || (a.wpm === b.wpm && a.accuracy > b.accuracy);
}

export const formatAccuracy = (value) => `${Number(value.toFixed(1))}%`;

export function formatDuration(ms) {
  return `${Number((ms / 1000).toFixed(1))}s`;
}

export function describeConfig({ mode, amount, punctuation, numbers }) {
  const extras = [punctuation && 'punctuation', numbers && 'numbers'].filter(Boolean);
  return [mode === 'time' ? `${amount} seconds` : `${amount} words`, ...extras].join(', ');
}
