/*
 * A character or word is weak only after enough attempts and a repeated
 * mistake, so a single slip isn't reported as a pattern.
 */
const MIN_ERRORS = 2;
export const MIN_CHAR_ATTEMPTS = 20;
export const MIN_WORD_ATTEMPTS = 3;

const OUTER_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
const WORD = /^\p{L}[\p{L}'-]*\p{L}$/u;

function sum(target, key, [attempts, errors]) {
  const entry = target.get(key) ?? { attempts: 0, errors: 0 };
  target.set(key, { attempts: entry.attempts + attempts, errors: entry.errors + errors });
}

function rankWeak(stats, minAttempts, limit) {
  return [...stats]
    .map(([key, { attempts, errors }]) => ({ key, attempts, errors, rate: (errors / attempts) * 100 }))
    .filter((s) => s.attempts >= minAttempts && s.errors >= MIN_ERRORS)
    .sort((a, b) => b.rate - a.rate || b.attempts - a.attempts)
    .slice(0, limit);
}

/**
 * Finds weak characters and words across tests, given their analyzeTest()
 * output. `enough` tells "no weak spots" from "not enough typing yet".
 */
export function findWeakSpots(details, limit = 8) {
  const chars = new Map();
  const words = new Map();
  const typedInstead = new Map();

  for (const detail of details) {
    for (const [char, stats] of Object.entries(detail.chars)) sum(chars, char, stats);
    for (const [text, stats] of Object.entries(detail.words)) {
      // "it," and "it" are the same word; numbers and code symbols aren't words.
      const word = text.replace(OUTER_PUNCTUATION, '');
      if (WORD.test(word)) sum(words, word, stats);
    }
    for (const [char, typed] of Object.entries(detail.mistakes ?? {})) {
      const counts = typedInstead.get(char) ?? new Map();
      typedInstead.set(char, counts);
      for (const [key, count] of Object.entries(typed)) counts.set(key, (counts.get(key) ?? 0) + count);
    }
  }

  const commonest = (char) => {
    const top = [...(typedInstead.get(char) ?? [])].sort((a, b) => b[1] - a[1])[0];
    return top && top[1] >= MIN_ERRORS ? top[0] : null;
  };
  const hasEnough = (stats, min) => [...stats.values()].some((s) => s.attempts >= min);
  return {
    chars: rankWeak(chars, MIN_CHAR_ATTEMPTS, limit).map((c) => ({ ...c, typedInstead: commonest(c.key) })),
    words: rankWeak(words, MIN_WORD_ATTEMPTS, limit),
    enoughChars: hasEnough(chars, MIN_CHAR_ATTEMPTS),
    enoughWords: hasEnough(words, MIN_WORD_ATTEMPTS),
  };
}
