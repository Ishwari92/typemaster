import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createTest, dailyStreak, dayNumber, mistakeGrid, msUntilNextDay, typingReducer, weekdayOf,
} from '../src/index.js';

test('days follow the calendar, whatever the time or clock changes', () => {
  assert.equal(dayNumber(new Date(2027, 0, 1, 0, 0)), 1);
  assert.equal(dayNumber(new Date(2027, 0, 1, 23, 59)), 1);
  assert.equal(dayNumber(new Date(2027, 0, 2)), 2);
  assert.equal(dayNumber(new Date(2028, 0, 1)), 366);
  assert.equal(dayNumber(new Date(2026, 5, 1)), 1);
  for (let i = 0; i < 800; i += 1) {
    const date = new Date(2027, 0, 1 + i, 12);
    assert.equal(dayNumber(date), i + 1);
    assert.equal(weekdayOf(i + 1), date.getDay());
  }
  assert.equal(msUntilNextDay(new Date(2027, 0, 1, 23, 59, 30)), 30_000);
});

test('a streak lasts until a whole day is missed', () => {
  assert.deepEqual(dailyStreak([], 5), { current: 0, best: 0 });
  assert.deepEqual(dailyStreak([3, 4, 5], 5), { current: 3, best: 3 });
  assert.deepEqual(dailyStreak([3, 4], 5), { current: 2, best: 2 });
  assert.deepEqual(dailyStreak([1, 2, 3], 5), { current: 0, best: 3 });
  assert.deepEqual(dailyStreak([5, 1, 2, 3, 5], 5), { current: 1, best: 3 });
  assert.deepEqual(dailyStreak([5, 9], 5), { current: 1, best: 1 }, 'a day from a wrong clock');
});

const type = (words, keys) =>
  [...keys].reduce(
    (state, key, i) => typingReducer(state, key === '<' ? { type: 'backspace', now: i * 10 } : { type: 'char', char: key, now: i * 10 }),
    createTest({ mode: 'daily' }, words),
  );

test('squares show where the mistakes were, corrected or not', () => {
  const words = ['aa', 'bb', 'cc', 'dd'];
  assert.deepEqual(mistakeGrid(type(words, 'aa bb cc dd'), 4), [0, 0, 0, 0]);
  const state = type(words, 'aa bx<b xx dd');
  assert.equal(state.status, 'finished');
  assert.deepEqual(mistakeGrid(state, 4), [0, 1, 2, 0]);
  assert.deepEqual(mistakeGrid(state, 2), [1, 2]);
  assert.equal(mistakeGrid(state).length, 4, 'never more squares than words');
  assert.deepEqual(mistakeGrid(type(words, 'aa b cc dd'), 4), [0, 1, 0, 0], 'a skipped letter');
});
