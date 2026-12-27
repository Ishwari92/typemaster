import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildResult, calculateAccuracy, calculateWpm, summarize,
} from '../src/utils/calculations.js';
import {
  countCorrect, createTest, moreWords, needsMoreWords, typingReducer,
} from '../src/utils/typingEngine.js';
import { generateWords } from '../src/utils/wordGenerator.js';
import { WORDS } from '../src/utils/words.js';
import { sanitizeConfig, sanitizeHistory, sanitizeSettings } from '../src/utils/storage.js';

const words = (list) => createTest({ mode: 'words', amount: list.length }, list);
const timed = (list, amount = 15) => createTest({ mode: 'time', amount }, list);
const type = (state, text, now = 1000) =>
  [...text].reduce((s, char) => typingReducer(s, { type: 'char', char, now }), state);
const back = (state, n = 1) =>
  Array.from({ length: n }).reduce((s) => typingReducer(s, { type: 'backspace' }), state);

test('WPM and accuracy formulas, including division by zero', () => {
  assert.equal(calculateWpm(250, 60000), 50);
  assert.equal(calculateWpm(100, 15000), 80);
  assert.equal(calculateWpm(10, 0), 0);
  assert.equal(calculateAccuracy(45, 50), 90);
  assert.equal(calculateAccuracy(0, 0), 0);
  const r = buildResult({ correct: 90, incorrect: 10, elapsedMs: 30000 });
  assert.deepEqual([r.wpm, r.rawWpm, r.accuracy, r.total], [36, 40, 90, 100]);
});

test('timer starts on the first real keystroke, not on a stray space', () => {
  let s = words(['ab', 'cd']);
  s = type(s, ' ', 500);
  assert.equal(s.status, 'idle');
  s = back(s);
  assert.equal(s.startedAt, null);
  s = type(s, 'a', 700);
  assert.deepEqual([s.status, s.startedAt], ['running', 700]);
});

test('perfect word test finishes on the last character', () => {
  const s = type(words(['ab', 'cd']), 'ab cd', 2000);
  assert.equal(s.status, 'finished');
  assert.deepEqual([countCorrect(s), s.incorrect], [5, 0]);
});

test('corrected mistakes still count, and retyping cannot inflate correct chars', () => {
  let s = type(words(['abc', 'd']), 'ax');
  assert.deepEqual([countCorrect(s), s.incorrect], [1, 1]);
  s = type(back(s), 'b');
  assert.deepEqual([countCorrect(s), s.incorrect], [2, 1]);
  for (let i = 0; i < 5; i += 1) s = type(back(s), 'b');
  assert.deepEqual([countCorrect(s), s.incorrect], [2, 1]);
});

test('backspace crosses word boundaries and removes the space credit', () => {
  let s = type(words(['ab', 'cd']), 'ab ');
  assert.equal(countCorrect(s), 3);
  s = back(s);
  assert.deepEqual([s.typed, countCorrect(s)], [['ab'], 2]);
  assert.deepEqual(back(s, 9).typed, ['']);
});

test('early, doubled and extra characters', () => {
  let s = type(words(['abc', 'de', 'f']), 'a  ');
  assert.deepEqual([s.typed, s.incorrect, countCorrect(s)], [['a', ''], 1, 1]);
  s = type(s, 'dexx');
  assert.deepEqual([s.typed.at(-1), s.incorrect], ['dexx', 3]);
  assert.equal(back(s).typed.at(-1), 'dex');
  assert.ok(type(s, 'x'.repeat(50)).typed.at(-1).length <= 12);
});

test('delete word', () => {
  let s = type(words(['abc', 'de', 'f']), 'abc de');
  s = typingReducer(s, { type: 'deleteWord' });
  assert.deepEqual(s.typed, ['abc', '']);
  s = typingReducer(s, { type: 'deleteWord' });
  assert.deepEqual(s.typed, ['']);
});

test('timed test ends exactly on the limit and ignores late input', () => {
  const running = type(timed(['ab', 'cd']), 'ab', 1000);
  const expired = typingReducer(running, { type: 'expire' });
  assert.deepEqual([expired.status, expired.finishedAt], ['finished', 16000]);
  assert.equal(type(expired, 'c', 17000), expired);
  const late = type(running, ' ', 99999);
  assert.deepEqual([late.status, late.finishedAt, late.typed], ['finished', 16000, ['ab']]);
});

test('expire before starting does nothing', () => {
  const s = timed(['ab']);
  assert.equal(typingReducer(s, { type: 'expire' }), s);
});

test('timed tests extend their word list', () => {
  let s = timed(['ab', 'cd']);
  assert.ok(needsMoreWords(s));
  s = typingReducer(s, { type: 'extend', words: moreWords(s) });
  assert.equal(s.words.length, 82);
});

test('word generator', () => {
  assert.ok(WORDS.every((w) => /^[a-z]+$/.test(w)) && new Set(WORDS).size === WORDS.length);
  for (const n of [10, 25, 50, 100]) assert.equal(generateWords(n).length, n);
  const plain = generateWords(5000);
  assert.ok(plain.every((w, i) => /^[a-z]+$/.test(w) && w !== plain[i - 1]));
  const all = generateWords(5000, { punctuation: true, numbers: true });
  assert.ok(all.some((w) => /\d/.test(w)) && all.some((w) => /[.,?]/.test(w)));
  assert.ok(all.every((w) => /^[\x21-\x7e]+$/.test(w)));
  assert.match(generateWords(1, { punctuation: true }, 'end.')[0], /^["(]?[A-Z]/);
});

test('summary and storage sanitizing', () => {
  assert.equal(summarize([]).averageWpm, 0);
  const s = summarize([{ wpm: 40, accuracy: 90 }, { wpm: 60, accuracy: 100 }]);
  assert.deepEqual([s.count, s.averageWpm, s.highestWpm, s.averageAccuracy], [2, 50, 60, 95]);
  assert.deepEqual(sanitizeHistory([{ id: 'x' }, null, 4]), []);
  assert.deepEqual(sanitizeHistory('junk'), []);
  assert.equal(sanitizeSettings({ fontSize: 900, theme: 'pink' }).fontSize, 40);
  assert.equal(sanitizeConfig({ mode: 'time', amount: 25 }).amount, 30);
});
