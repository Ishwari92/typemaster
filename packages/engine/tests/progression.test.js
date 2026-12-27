import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BADGES, DAILY_XP_CAP, calculateXp, levelForXp, practiceStreaks, progressFrom, summarizeProgression, xpForLevel,
} from '../src/index.js';

const at = (day, hour = 12, minute = 0) => new Date(2026, 9, day, hour, minute).getTime(); // spans a clock change in many zones
let next = 0;
const result = (completedAt, extra = {}) => ({
  id: `r${(next += 1)}`, completedAt, durationMs: 30000, correct: 200, incorrect: 0, wpm: 30, accuracy: 100,
  config: { mode: 'time', amount: 30 }, ...extra,
});
const earned = (history) => summarizeProgression(history).badges.filter((b) => b.earnedAt !== null).map((b) => b.id);

test('XP matches hand calculations', () => {
  const xp = (config, correct = 200, accuracy = 100) => calculateXp({ correct, accuracy, config });
  assert.equal(xp({ mode: 'time' }), 40);
  assert.equal(xp({ mode: 'time' }, 200, 50), 10);
  assert.equal(xp({ mode: 'words', difficulty: 'easy' }), 32);
  assert.equal(xp({ mode: 'words', difficulty: 'expert' }), 60);
  assert.equal(xp({ mode: 'code', difficulty: 'expert' }), 50);
  assert.equal(xp({ mode: 'quote', difficulty: 'expert' }), 40);
  assert.equal(xp({ mode: 'time' }, 0, 0), 0);
});

test('levels start at 1 and change exactly at their threshold', () => {
  assert.deepEqual([1, 2, 3, 4].map(xpForLevel), [0, 283, 520, 800]);
  assert.deepEqual([0, 282, 283, 799, 800].map(levelForXp), [1, 1, 2, 3, 4]);
});

test('the daily cap applies per day and starts afresh the next', () => {
  const big = { correct: 10000 }; // 2000 XP
  const history = [result(at(1), big), result(at(1, 13), big), result(at(1, 14), big), result(at(2), big)];
  const { xp, awards, xpByDay } = summarizeProgression(history);
  assert.deepEqual([...awards.values()], [2000, 1000, 0, 2000]);
  assert.equal(xp, 5000);
  assert.deepEqual([...xpByDay.values()], [DAILY_XP_CAP, 2000]);
  assert.equal(progressFrom(history, history[1].id).capped, true);
  assert.equal(progressFrom(history, history[3].id).capped, false);
});

test('an empty history has no progress and no badges', () => {
  const p = summarizeProgression([]);
  assert.deepEqual([p.xp, p.level, p.levelStart, p.nextLevelAt], [0, 1, 0, 283]);
  assert.ok(p.badges.every((b) => b.earnedAt === null && b.value === 0));
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
});

test('speed badges need a long enough and accurate enough test', () => {
  assert.ok(!earned([result(at(1), { wpm: 70, durationMs: 14000 })]).includes('speed-40'));
  assert.ok(!earned([result(at(1), { wpm: 70, accuracy: 89.9 })]).includes('speed-40'));
  const ids = earned([result(at(1), { wpm: 60, durationMs: 15000, accuracy: 90 })]);
  assert.deepEqual(ids.filter((id) => id.startsWith('speed')), ['speed-40', 'speed-60']);
});

test('a badge keeps the date it was first earned', () => {
  const p = summarizeProgression([result(at(1), { accuracy: 98 }), result(at(2)), result(at(3))]);
  assert.equal(p.badges.find((b) => b.id === 'flawless').earnedAt, at(2));
});

test('streak badges agree with the streaks shown in the statistics', () => {
  for (const days of [[1, 2, 4, 5], [1, 2, 3], [20, 21, 22, 23, 24, 25, 26], [23, 24, 25, 26, 27], [1, 1, 2, 2, 4]]) {
    const history = days.map((d, i) => result(at(d, 10, i)));
    const { longest } = practiceStreaks(history, at(28));
    assert.equal(earned(history).includes('streak-3'), longest >= 3, String(days));
    assert.equal(earned(history).includes('streak-7'), longest >= 7, String(days));
  }
});

test('languages, code and expert count only where they apply', () => {
  const config = (extra) => ({ config: { mode: 'time', amount: 30, language: 'en', difficulty: 'medium', codeLanguage: 'python', ...extra } });
  const three = ['en', 'fr', 'de'].map((language) => result(at(1), config({ language })));
  assert.ok(earned(three).includes('languages-3'));
  assert.ok(!earned(three).includes('code-3'));
  const code = ['fr', 'de', 'es'].map((language) => result(at(1), config({ mode: 'code', language, difficulty: 'expert' })));
  assert.deepEqual(['languages-3', 'code-3', 'expert'].map((id) => earned(code).includes(id)), [false, false, false]);
  assert.ok(earned([result(at(1), config({ difficulty: 'expert' }))]).includes('expert'));
});

test('a test reports only what it added', () => {
  const history = [result(at(1), { correct: 1400 }), result(at(1, 13), { correct: 100 }), result(at(1, 14))];
  assert.equal(progressFrom(history, history[0].id).level, null); // 280 XP
  const second = progressFrom(history, history[1].id);
  assert.deepEqual([second.xp, second.level, second.badges], [20, 2, []]);
  assert.ok(progressFrom(history, history[0].id).badges.some((b) => b.id === 'tests-1'));
  assert.equal(progressFrom(history, 'missing'), null);
});
