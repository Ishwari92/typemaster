import { CODE_LANGUAGES, DIFFICULTIES, LANGUAGES } from '@typemaster/content';

export const formatAccuracy = (value) => `${Number(value.toFixed(1))}%`;

export function formatDuration(ms) {
  return `${Number((ms / 1000).toFixed(1))}s`;
}

/** Results saved before modes and languages existed have only the first four fields. */
export function describeConfig(config) {
  const { mode, amount, punctuation, numbers, language = 'en', difficulty = 'medium' } = config;
  const inLanguage = language !== 'en' && LANGUAGES[language];
  if (mode === 'code') return `${CODE_LANGUAGES[config.codeLanguage]} code`;
  if (mode === 'custom') return 'Custom text';
  if (mode === 'quote') return ['Quote', inLanguage].filter(Boolean).join(', ');

  const expert = difficulty === 'expert'; // implies punctuation and numbers
  return [
    `${amount} ${mode === 'time' ? 'seconds' : 'words'}`,
    inLanguage,
    difficulty !== 'medium' && DIFFICULTIES[difficulty].toLowerCase(),
    punctuation && !expert && 'punctuation',
    numbers && !expert && 'numbers',
  ]
    .filter(Boolean)
    .join(', ');
}
