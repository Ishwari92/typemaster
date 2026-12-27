export const formatAccuracy = (value) => `${Number(value.toFixed(1))}%`;

export function formatDuration(ms) {
  return `${Number((ms / 1000).toFixed(1))}s`;
}

export function describeConfig({ mode, amount, punctuation, numbers }) {
  const extras = [punctuation && 'punctuation', numbers && 'numbers'].filter(Boolean);
  return [mode === 'time' ? `${amount} seconds` : `${amount} words`, ...extras].join(', ');
}
