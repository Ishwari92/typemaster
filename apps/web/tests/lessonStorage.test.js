import assert from 'node:assert/strict';
import test from 'node:test';
import { loadLessons, saveLesson } from '../src/utils/lessonStorage.js';

test('each lesson keeps its most accurate result', (t) => {
  const store = new Map();
  const before = globalThis.localStorage;
  const fake = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true });
  t.after(() => Object.defineProperty(globalThis, 'localStorage', { value: before, configurable: true, writable: true }));

  assert.deepEqual(loadLessons(), {});
  saveLesson('a', { accuracy: 95, wpm: 20, passed: true });
  saveLesson('a', { accuracy: 80, wpm: 60 });
  saveLesson('b', { accuracy: 70, wpm: 10 });
  assert.deepEqual(saveLesson('a', { accuracy: 95, wpm: 25 }), { a: { accuracy: 95, wpm: 25 }, b: { accuracy: 70, wpm: 10 } });
  assert.deepEqual(loadLessons().a, { accuracy: 95, wpm: 25 });

  store.set('typemaster:lessons', '{"a":{"accuracy":"x"},"b":null,"c":{"accuracy":90,"wpm":1}}');
  assert.deepEqual(Object.keys(loadLessons()), ['c']);
});
