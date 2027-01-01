import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FINGERS, KEY_ROWS, createLesson, expectedChar, fingerOf, pressLessonKey, strokeFor, summarizeLesson,
} from '../src/index.js';

const type = (state, keys, gap = 200) => [...keys].reduce((s, key, i) => pressLessonKey(s, key, i * gap), state);

test('every key on the picture has a finger, and every finger a home key', () => {
  for (const key of KEY_ROWS.flat()) assert.ok(FINGERS.includes(fingerOf(key)), key);
  assert.deepEqual([...'asdfjkl;'].map(fingerOf), FINGERS);
});

test('Shift is held by the other hand', () => {
  assert.deepEqual(strokeFor('F'), { key: 'f', finger: 'left index', shift: 'right' });
  assert.deepEqual(strokeFor('?'), { key: '/', finger: 'right little', shift: 'left' });
  assert.deepEqual(strokeFor('!'), { key: '1', finger: 'left little', shift: 'right' });
  assert.equal(strokeFor('"').key, "'");
  assert.equal(strokeFor('j').shift, null);
  assert.equal(strokeFor(' ').finger, 'thumb');
  assert.equal(strokeFor('é'), null);
});

test('a lesson waits for the right key and counts one miss per character', () => {
  const state = type(createLesson(['fj', 'j']), 'fxyz');
  assert.equal(expectedChar(state), 'j');
  assert.equal(state.wrong, 'z');
  assert.deepEqual(state.misses, { j: 1 });
  const done = type(createLesson(['fj', 'j']), 'fxyzj j');
  assert.ok(done.finished);
  assert.equal(done.wrong, null);
  assert.equal(summarizeLesson(done).accuracy, 75);
  assert.deepEqual(summarizeLesson(done).missedKeys, ['j']);
  assert.equal(pressLessonKey(done, 'f', 9999), done);
});

test('lines are joined by a space', () => {
  const state = type(createLesson(['ab', 'cd']), 'ab');
  assert.equal(expectedChar(state), ' ');
  assert.equal(expectedChar(pressLessonKey(state, ' ', 999)), 'c');
});

test('speed leaves out long breaks', () => {
  let state = createLesson(['aaaaa']);
  for (const at of [0, 1000, 2000, 600000, 601000]) state = pressLessonKey(state, 'a', at);
  assert.equal(state.activeMs, 6000);
  const { wpm, passed } = summarizeLesson(state);
  assert.equal(wpm, 10);
  assert.ok(passed);
});
