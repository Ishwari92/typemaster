import { createTest, generatePractice, parseText, practiceFocus } from '@typemaster/engine';
import { QUOTES } from './quotes.js';
import { SNIPPETS } from './snippets.js';
import * as de from './words/de.js';
import * as en from './words/en.js';
import * as es from './words/es.js';
import * as fr from './words/fr.js';
import { RARE } from './words/rare.js';

const WORD_DATA = { en, es, fr, de };
const EASY_MAX_LENGTH = 4;
const PRACTICE_WORDS = 30;

export const LANGUAGES = { en: 'English', es: 'Spanish', fr: 'French', de: 'German' };
export const DIFFICULTIES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' };
export const CODE_LANGUAGES = { javascript: 'JavaScript', python: 'Python', java: 'Java', sql: 'SQL' };
export const QUOTE_LENGTHS = { any: 'Any length', short: 'Short', medium: 'Medium', long: 'Long' };

export const quoteLength = ({ text }) => {
  if (text.length <= 90) return 'short';
  return text.length <= 180 ? 'medium' : 'long';
};

/** Quote lengths that exist in a language, so none on offer comes up empty. */
export const quoteLengthsFor = (language) => {
  const found = new Set(QUOTES.filter((q) => q.language === language).map(quoteLength));
  return Object.keys(QUOTE_LENGTHS).filter((length) => length === 'any' || found.has(length));
};

/** Easy: short common words. Medium: common. Hard: long and rarer. Expert: hard, always with punctuation and numbers. */
export function wordOptions({ language = 'en', difficulty = 'medium', punctuation, numbers }) {
  const { common, advanced, openers } = WORD_DATA[language];
  const expert = difficulty === 'expert';
  const lists = {
    easy: () => common.filter((word) => word.length <= EASY_MAX_LENGTH),
    medium: () => common,
    hard: () => advanced,
    expert: () => advanced,
  };
  return {
    wordList: lists[difficulty](),
    openers,
    punctuation: expert || punctuation,
    numbers: expert || numbers,
  };
}

const practiceWords = (language) => [
  ...new Set([...WORD_DATA[language].common, ...WORD_DATA[language].advanced, ...RARE[language]]),
];

/** The weak keys and words that practice in this language can train. Both lists are empty without enough data. */
export const focusFor = (language, weakSpots) => practiceFocus(weakSpots, practiceWords(language));

/** Ordinary words until there is something to focus on. */
function createPractice(config, weakSpots) {
  const focus = focusFor(config.language, weakSpots);
  if (focus.keys.length === 0 && focus.words.length === 0) {
    const plain = { ...config, mode: 'words', amount: PRACTICE_WORDS, difficulty: 'medium', punctuation: false, numbers: false };
    return { ...createTest(plain, null, { wordOptions: wordOptions(plain) }), config, source: { id: 'weak', ...focus } };
  }
  const words = generatePractice(PRACTICE_WORDS, focus, practiceWords(config.language));
  return createTest(config, words, { source: { id: 'weak', ...focus } });
}

function pickOther(items, previousId) {
  const others = items.filter((item) => item.id !== previousId);
  const pool = others.length > 0 ? others : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function findText(config, previousId) {
  if (config.mode === 'code') {
    return pickOther(SNIPPETS.filter((s) => s.language === config.codeLanguage), previousId);
  }
  const quotes = QUOTES.filter((q) => q.language === config.language);
  const sized = quotes.filter((q) => config.quoteLength === 'any' || quoteLength(q) === config.quoteLength);
  return pickOther(sized.length > 0 ? sized : quotes, previousId);
}

/** Creates a test for any mode. `previousId` avoids the same quote or snippet twice in a row. */
export function createTestFor(config, { customText = '', previousId, weakSpots } = {}) {
  if (config.mode === 'weak') return createPractice(config, weakSpots);
  if (config.mode === 'time' || config.mode === 'words') {
    return createTest(config, null, { wordOptions: wordOptions(config) });
  }
  const given = config.mode === 'custom' || config.mode === 'daily';
  const source = given ? { id: config.mode, text: customText } : findText(config, previousId);
  const { words, separators } = parseText(source.text);
  return createTest(config, words, { separators, source });
}
export { dailyChallenge } from './daily.js';
export { COURSE_UNITS, LESSONS, lessonFingers, lessonLines } from './course.js';
export { RACE_WORD_LIST, memoryPhrase, pickBossWord } from './games.js';
