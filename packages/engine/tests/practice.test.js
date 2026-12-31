import assert from 'node:assert/strict';
import test from 'node:test';
import { WORDS, generatePractice, practiceFocus } from '../src/index.js';

const weak = (chars, words = []) => ({
  chars: chars.map((key) => ({ key, rate: 10 })),
  words: words.map((key) => ({ key })),
});
const practice = (chars, words, count = 60, list = WORDS) =>
  generatePractice(count, practiceFocus(weak(chars, words), list), list);

test('every word trains one of the weak letters', () => {
  const words = practice(['b', 'v']);
  assert.equal(words.length, 60);
  assert.ok(words.every((word) => /[bv]/.test(word)));
  assert.ok(words.filter((word) => word.includes('v')).length >= 20);
  assert.ok(words.filter((word) => word.includes('b')).length >= 20);
});

test('weak words come back, but nothing is repeated straight away', () => {
  const words = practice(['r'], ['because', 'through']);
  assert.ok(words.includes('because') || words.includes('through'));
  assert.ok(words.every((word, i) => word !== words[i - 1]));
  assert.equal(practice([], ['because']).filter((word) => word === 'because').length > 5, true);
});

test('capitals, digits and marks are typed where they belong', () => {
  assert.ok(practice(['T']).every((word) => /^T/.test(word)));
  assert.ok(practice(['7']).every((word) => /^\d*7\d*$/.test(word)));
  assert.ok(practice(['0']).every((word) => /^\d*0\d*$/.test(word)));
  assert.ok(practice([',']).every((word) => /^\w+,$/.test(word)));
  assert.ok(practice(['"']).every((word) => /^"\w+"$/.test(word)));
  assert.ok(practice(['`']).every((word) => /^`\w+`$/.test(word)));
  assert.ok(practice(['}']).every((word) => /^\{\w+\}$/.test(word)));
});

test('the focus leaves out what the language cannot train', () => {
  const focus = practiceFocus(weak([' ', '\n', 'ñ', 'e'], ['because', 'gracias']), WORDS);
  assert.deepEqual(focus, { keys: [{ key: 'e', rate: 10 }], words: ['because'] });
  assert.deepEqual(practiceFocus(null, WORDS), { keys: [], words: [] });
});

test('a letter with a single word still works', () => {
  const words = practice(['z'], [], 10, ['lazy', 'dog', 'cat']);
  assert.equal(words.length, 10);
  assert.ok(words.filter((word) => word === 'lazy').length >= 4);
  assert.ok(words.every((word, i) => word !== words[i - 1]));
});
