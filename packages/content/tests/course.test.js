import assert from 'node:assert/strict';
import test from 'node:test';
import { createLesson, expectedChar, pressLessonKey, strokeFor, summarizeLesson } from '@typemaster/engine';
import { COURSE_UNITS, LESSONS, lessonFingers, lessonLines } from '../src/index.js';

const RUNS = 40;

test('lessons have unique ids, a known unit and a tip', () => {
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const lesson of LESSONS) {
    assert.ok(COURSE_UNITS.includes(lesson.unit));
    assert.ok(lesson.tip.length > 10);
  }
});

test('the course teaches every letter, capital and digit', () => {
  const { known } = LESSONS.at(-1);
  for (const key of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') assert.ok(known.has(key), key);
});

test('a lesson only uses keys taught so far, and uses its new ones', () => {
  for (const lesson of LESSONS) {
    for (let run = 0; run < RUNS; run += 1) {
      const lines = lessonLines(lesson);
      const text = lines.join(' ');
      assert.equal(lines.length, 4, lesson.id);
      for (const char of text) {
        assert.ok(lesson.known.has(char), `${lesson.id}: ${char} in "${text}"`);
        assert.ok(strokeFor(char), char);
      }
      assert.ok(lines.every((line) => line.length >= 20 && line.length <= 44 && line === line.trim()), `${lesson.id}: ${text}`);
      if (lesson.keys.length <= 4 && lesson.id !== 'marks') {
        for (const key of lesson.keys) assert.ok(text.includes(key), `${lesson.id} lacks ${key}`);
      }
    }
  }
});

test('words appear as soon as there are enough letters', () => {
  const text = lessonLines(LESSONS.find((l) => l.id === 'home-review')).join(' ');
  assert.ok(text.split(' ').every((word) => word.length > 1 && /a/.test(word)), text);
});

test('every lesson can be finished', () => {
  for (const lesson of LESSONS) {
    let state = createLesson(lessonLines(lesson));
    for (let now = 0; !state.finished; now += 100) state = pressLessonKey(state, expectedChar(state), now);
    assert.equal(summarizeLesson(state).accuracy, 100);
  }
  assert.deepEqual(lessonFingers(LESSONS[0]).map((f) => f.finger), ['left index', 'right index']);
});
