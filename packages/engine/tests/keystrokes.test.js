import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  BACKSPACE, analyzeTest, countCorrect, createTest, generateWords, replayTest, typingReducer,
} from '../src/index.js';

const START = 5000.4;

/** Types one input every `gap` ms; '<' is backspace and '#' deletes a word. */
function run(config, words, inputs, gap = 100) {
  let state = createTest(config, words);
  [...inputs].forEach((key, i) => {
    const now = START + i * gap;
    const type = { '<': 'backspace', '#': 'deleteWord' }[key] ?? 'char';
    state = typingReducer(state, { type, char: key, now });
  });
  return state;
}
const wordsConfig = (n) => ({ mode: 'words', amount: n });

test('log records effective input with time since the start', () => {
  const s = run(wordsConfig(2), ['ab', 'cd'], 'ax<b  c');
  assert.deepEqual(s.log, [[0, 'a'], [100, 'x'], [200, BACKSPACE], [300, 'b'], [400, ' '], [600, 'c']]);
});

test('input with no effect is not logged', () => {
  assert.deepEqual(run(wordsConfig(1), ['ab'], ' <#').log, []);
  assert.equal(run(wordsConfig(2), ['ab', 'c'], 'a<<<').log.length, 2);
});

test('replaying a log rebuilds the same test', () => {
  const words = generateWords(40, { punctuation: true });
  const keys = [...words.join(' ')].map((c, i) => (i % 11 === 5 ? `x<${c}` : i % 17 === 3 ? 'q' : c));
  const original = run({ mode: 'words', amount: 40 }, words, `${keys.join('')}#ab <<`);
  const copy = replayTest(original);
  assert.deepEqual(copy.typed, original.typed);
  assert.equal(copy.incorrect, original.incorrect);
  assert.equal(countCorrect(copy), countCorrect(original));
});

test('a key just inside the time limit survives a replay', () => {
  let s = createTest({ mode: 'time', amount: 15 }, ['abc', 'd']);
  s = typingReducer(s, { type: 'char', char: 'a', now: START });
  s = typingReducer(s, { type: 'char', char: 'b', now: START + 14999.7 });
  assert.equal(s.status, 'running');
  assert.deepEqual(replayTest(s).typed, ['ab']);
});

test('character statistics: attempts, errors and time', () => {
  const { chars } = analyzeTest(run(wordsConfig(2), ['ab', 'a'], 'ax<b a'));
  assert.deepEqual(chars, { a: [2, 0, 100], b: [2, 1, 200], ' ': [1, 0, 100] });
});

test('word statistics count corrected words as errors', () => {
  const { words } = analyzeTest(run(wordsConfig(3), ['ab', 'cd', 'ab'], 'ab cx<d ab'));
  assert.deepEqual(words, { ab: [2, 0, 400], cd: [1, 1, 500] });
});

test('a word cut off by the timer is left out', () => {
  let s = run({ mode: 'time', amount: 15 }, ['ab', 'cd', 'ef'], 'ab c');
  s = typingReducer(s, { type: 'expire' });
  const { words, samples } = analyzeTest(s);
  assert.deepEqual(Object.keys(words), ['ab']);
  assert.equal(samples.length, 15);
  assert.equal(samples[0], 48);
  assert.ok(samples.slice(1).every((v) => v === 0));
});

test('samples agree with raw WPM and pauses are capped', () => {
  const s = run(wordsConfig(1), ['abcdefghijk'], 'abcdefghijk', 200);
  assert.deepEqual(analyzeTest(s).samples, [60, 60]);
  assert.equal(analyzeTest(run(wordsConfig(1), ['ab'], 'ab', 9000)).chars.b[2], 2000);
});

test('words named like built-in properties are safe', () => {
  const { words } = analyzeTest(run(wordsConfig(1), ['constructor'], 'constructor'));
  assert.deepEqual(words.constructor.slice(0, 2), [1, 0]);
});

test('the engine only imports its own files', () => {
  const root = new URL('../src/', import.meta.url);
  for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.js'))) {
    const source = readFileSync(new URL(file.replaceAll('\\', '/'), root), 'utf8');
    for (const [, from] of source.matchAll(/from '([^']+)'/g)) assert.match(from, /^\.\.?\//, file);
  }
});
