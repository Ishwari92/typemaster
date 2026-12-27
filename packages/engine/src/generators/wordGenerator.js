import { WORDS } from './words.js';

const NUMBER_RATE = 0.15;
const SENTENCE_END = /[.?!]"?$/;

const pick = (list, random) => list[Math.floor(random() * list.length)];
const capitalize = (word) => word[0].toUpperCase() + word.slice(1);

function randomNumber(random) {
  const digits = 1 + Math.floor(random() * 4);
  const min = digits === 1 ? 0 : 10 ** (digits - 1);
  return String(min + Math.floor(random() * (10 ** digits - min)));
}

function punctuate(word, startsSentence, openers, random) {
  const base = startsSentence ? capitalize(word) : word;
  const roll = random();
  // Keep sentences at least two words long.
  if (!startsSentence && roll < 0.1) return `${base}.`;
  if (!startsSentence && roll < 0.125) return `${openers['?'] ?? ''}${base}?`;
  if (!startsSentence && roll < 0.145) return `${openers['!'] ?? ''}${base}!`;
  if (roll < 0.22) return `${base},`;
  if (roll < 0.235) return `${base};`;
  if (roll < 0.26) return `"${base}"`;
  if (roll < 0.28) return `(${base})`;
  return base;
}

/**
 * Generates `count` random words. Pass `previous` (the last word already on
 * screen) when extending a test so words don't repeat and sentences continue.
 * `openers` maps closing marks to opening ones, as in Spanish: { '?': '¿' }.
 */
export function generateWords(count, options = {}, previous = null, random = Math.random) {
  const { punctuation = false, numbers = false, wordList = WORDS, openers = {} } = options;
  const result = [];
  let last = previous;
  let lastBase = previous?.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') ?? null;

  for (let i = 0; i < count; i += 1) {
    let base;
    do {
      base = numbers && random() < NUMBER_RATE ? randomNumber(random) : pick(wordList, random);
    } while (base.toLowerCase() === lastBase);

    const startsSentence = last === null || SENTENCE_END.test(last);
    const word = punctuation ? punctuate(base, startsSentence, openers, random) : base;
    result.push(word);
    last = word;
    lastBase = base.toLowerCase();
  }
  return result;
}
