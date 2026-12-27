import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTest, countCorrect, createTest, findUntypeable, generateWords, normalizeText, parseText, replayTest, typingReducer,
} from '../src/index.js';

const CODE = `
  if (a) {
    b();

    c();
  }`;
const start = (text) => {
  const { words, separators } = parseText(text);
  return createTest({ mode: 'code' }, words, { separators });
};
const type = (state, text) =>
  [...text].reduce((s, char, i) => typingReducer(s, { type: 'char', char, now: 1000 + i * 50 }), state);

test('text keeps line breaks, blank lines and relative indentation', () => {
  assert.deepEqual(parseText(CODE), {
    words: ['if', '(a)', '{', 'b();', 'c();', '}'],
    separators: [' ', ' ', '\n  ', '\n\n  ', '\n', ' '],
  });
  assert.deepEqual(parseText('  \n \n'), { words: [], separators: [] });
});

test('typographic characters become keyboard ones', () => {
  assert.equal(normalizeText('“Hi” – it’s…\u00a0ok\u200b\r\n\tx'), '"Hi" - it\'s... ok\n  x');
  assert.equal(normalizeText('e\u0301'), 'é');
});

test('characters that cannot be scored are reported', () => {
  assert.deepEqual(findUntypeable('Año, straße, мир, 5 €'), []);
  assert.deepEqual(findUntypeable('ok 😀 漢 😀'), ['😀', '漢']);
  assert.ok(findUntypeable('नमस्ते').length > 0);
});

test('Enter ends lines, indentation is skipped, and the last character finishes', () => {
  const s = type(start(CODE), 'if (a) {\nb();\nc();\n}');
  assert.equal(s.status, 'finished');
  assert.deepEqual([countCorrect(s), s.incorrect], [20, 0]);
  assert.deepEqual(analyzeTest(s).chars['\n'].slice(0, 2), [3, 0]);
});

test('Enter does nothing where a space belongs', () => {
  const s = type(start(CODE), 'if');
  assert.equal(type(s, '\n'), s);
});

test('a space at the end of a line is a mistake but never a trap', () => {
  let s = type(start('a\nb'), 'a ');
  assert.deepEqual([s.typed, s.incorrect], [['a '], 1]);
  s = type(s, '\n');
  assert.deepEqual([s.typed, countCorrect(s)], [['a ', ''], 2]);
  s = type(s, 'b');
  assert.equal(s.status, 'finished');
  assert.deepEqual(replayTest(s).typed, s.typed);
  assert.deepEqual(analyzeTest(s).chars['\n'].slice(0, 2), [2, 1]);
});

test('Spanish questions and exclamations are opened as well as closed', () => {
  const words = generateWords(3000, { punctuation: true, openers: { '?': '¿', '!': '¡' } });
  assert.ok(words.some((w) => w.endsWith('?')));
  assert.ok(words.every((w) => w.endsWith('?') === w.startsWith('¿') && w.endsWith('!') === w.startsWith('¡')));
});
