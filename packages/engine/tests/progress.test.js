import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTest, calculateConsistency, createTest, findWeakSpots, periodStart, personalBests, practiceCalendar,
  practiceStreaks, summarizePeriods, testKind, typingReducer,
} from '../src/index.js';

const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();
const result = (completedAt, extra = {}) => ({
  completedAt, durationMs: 30000, wpm: 50, rawWpm: 55, accuracy: 95, config: { mode: 'time', amount: 30 }, ...extra,
});

test('consistency matches a hand calculation', () => {
  // mean 50, deviations -10 10 -10 10 0, variance 80
  const expected = 100 * (1 - Math.sqrt(80) / 50);
  assert.ok(Math.abs(calculateConsistency([40, 60, 40, 60, 50]) - expected) < 1e-9);
  assert.equal(calculateConsistency([60, 60, 60, 60, 60]), 100);
  assert.equal(calculateConsistency([300, 0, 0, 0, 0]), 0); // deviation is twice the mean
  assert.equal(calculateConsistency([60, 60, 60, 60]), null);
  assert.equal(calculateConsistency([0, 0, 0, 0, 0]), null);
});

test('weeks start on Monday and months on the 1st', () => {
  // 27 December 2026 is a Sunday
  assert.equal(periodStart(at(2026, 12, 27, 23), 'week'), at(2026, 12, 21, 0));
  assert.equal(periodStart(at(2026, 12, 28, 0), 'week'), at(2026, 12, 28, 0));
  assert.equal(periodStart(at(2026, 12, 27), 'month'), at(2026, 12, 1, 0));
});

test('period averages match hand calculations and gaps stay empty', () => {
  const history = [
    result(at(2026, 12, 24, 0), { wpm: 40, consistency: 80 }),
    result(at(2026, 12, 24, 23), { wpm: 60, rawWpm: 65, accuracy: 85, durationMs: 15000 }),
    result(at(2026, 12, 26)),
  ];
  const days = summarizePeriods(history, 'day', 30, at(2026, 12, 27));
  assert.deepEqual(days, [
    { start: at(2026, 12, 24, 0), count: 2, timeMs: 45000, wpm: 50, rawWpm: 60, accuracy: 90, consistency: 80 },
    { start: at(2026, 12, 25, 0), count: 0, timeMs: 0, wpm: null, rawWpm: null, accuracy: null, consistency: null },
    { start: at(2026, 12, 26, 0), count: 1, timeMs: 30000, wpm: 50, rawWpm: 55, accuracy: 95, consistency: null },
    { start: at(2026, 12, 27, 0), count: 0, timeMs: 0, wpm: null, rawWpm: null, accuracy: null, consistency: null },
  ]);
  assert.deepEqual(summarizePeriods(history, 'week', 5, at(2026, 12, 28)).map((w) => w.count), [3, 0]);
  assert.deepEqual(summarizePeriods(history, 'day', 2, at(2026, 12, 27)).map((d) => d.count), [1, 0]);
});

test('months cross the year and are not skipped at the 31st', () => {
  const history = [result(at(2026, 11, 30)), result(at(2027, 1, 31))];
  const months = summarizePeriods(history, 'month', 12, at(2027, 1, 31));
  assert.deepEqual(months.map((m) => [new Date(m.start).getMonth() + 1, m.count]), [[11, 1], [12, 0], [1, 1]]);
});

test('the calendar has whole weeks up to today, each day once', () => {
  const now = at(2026, 12, 27);
  const days = practiceCalendar([result(now), result(now)], 26, now);
  assert.equal(days.length, 26 * 7); // today is a Sunday
  assert.equal(new Date(days[0].start).getDay(), 1);
  assert.equal(new Set(days.map((d) => new Date(d.start).toDateString())).size, days.length);
  assert.deepEqual(days.at(-1), { start: at(2026, 12, 27, 0), count: 2, timeMs: 60000 });
});

test('streaks: gaps, short tests, today still open', () => {
  const on = (...days) => days.map((d) => result(at(2026, 12, d)));
  const now = at(2026, 12, 27);
  assert.deepEqual(practiceStreaks(on(20, 21, 22, 25, 26, 27, 27), now), { current: 3, longest: 3, practicedToday: true });
  assert.deepEqual(practiceStreaks(on(20, 21, 22, 23, 25, 26), now), { current: 2, longest: 4, practicedToday: false });
  assert.deepEqual(practiceStreaks(on(24, 25), now), { current: 0, longest: 2, practicedToday: false });
  assert.deepEqual(practiceStreaks([], now), { current: 0, longest: 0, practicedToday: false });
  assert.equal(practiceStreaks([result(now, { durationMs: 14000 })], now).current, 0);
  assert.equal(practiceStreaks([result(now, { durationMs: 14999.9999999 })], now).current, 1);
});

test('personal bests are kept per kind of test', () => {
  const words = { mode: 'words', amount: 10 };
  const history = [
    result(1, { wpm: 50, accuracy: 90 }), result(2, { wpm: 50, accuracy: 97 }), result(3, { wpm: 45 }),
    result(4, { wpm: 80, config: words }),
  ];
  assert.deepEqual(personalBests(history).map((p) => [p.best.completedAt, p.count]), [[2, 3], [4, 1]]);
});

test('test kinds: old results match new defaults, expert implies extras', () => {
  const now = { mode: 'time', amount: 30, language: 'en', difficulty: 'medium', punctuation: false, numbers: false, quoteLength: 'any' };
  assert.equal(testKind({ mode: 'time', amount: 30, punctuation: false, numbers: false }), testKind(now));
  assert.notEqual(testKind(now), testKind({ ...now, language: 'fr' }));
  assert.notEqual(testKind(now), testKind({ ...now, punctuation: true }));
  assert.equal(testKind({ ...now, difficulty: 'expert' }), testKind({ ...now, difficulty: 'expert', numbers: true }));
});

test('the wrong keys pressed are recorded', () => {
  let s = createTest({ mode: 'words', amount: 1 }, ['abc']);
  ['a', 'v', 'backspace', 'v', 'backspace', 'b', 'c'].forEach((key, i) => {
    s = typingReducer(s, key === 'backspace' ? { type: key, now: i } : { type: 'char', char: key, now: i });
  });
  assert.deepEqual(analyzeTest(s).mistakes, { b: { v: 2 } });
});

test('weak spots need enough attempts and a repeated mistake', () => {
  const details = [
    { chars: { a: [15, 1, 0], b: [10, 3, 0], c: [100, 1, 0] }, words: { 'the,': [1, 1, 0], once: [1, 1, 0], '2026': [9, 9, 0], 'x();': [9, 9, 0] }, mistakes: { a: { s: 1 }, b: { v: 3 } } },
    { chars: { a: [15, 2, 0], b: [9, 3, 0], c: [100, 0, 0] }, words: { the: [3, 1, 0], constructor: [4, 0, 0] } },
    { chars: { a: [10, 1, 0] }, words: {}, mistakes: { a: { s: 1, q: 1 } } },
  ];
  assert.deepEqual(findWeakSpots(details), {
    chars: [{ key: 'a', attempts: 40, errors: 4, rate: 10, typedInstead: 's' }], // b has 19 attempts, c one error
    words: [{ key: 'the', attempts: 4, errors: 2, rate: 50 }],
    enoughChars: true,
    enoughWords: true,
  });
  assert.deepEqual(findWeakSpots([]), { chars: [], words: [], enoughChars: false, enoughWords: false });
});
