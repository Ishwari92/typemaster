import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyShareText } from '../src/components/daily/shareDaily.js';
import { loadDaily, saveDaily } from '../src/utils/dailyStorage.js';

test('only the first result of a day counts', (t) => {
  const store = new Map();
  const before = globalThis.localStorage;
  const fake = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true });
  t.after(() => Object.defineProperty(globalThis, 'localStorage', { value: before, configurable: true, writable: true }));

  assert.deepEqual(loadDaily(), {});
  saveDaily(3, { wpm: 50, accuracy: 95, grid: [0, 1], id: 'x' });
  assert.deepEqual(saveDaily(3, { wpm: 90, accuracy: 99, grid: [0, 0] }), { 3: { wpm: 50, accuracy: 95, grid: [0, 1] } });
  store.set('typemaster:daily', '{"1":{"wpm":"x"},"2":null,"x":{"wpm":1,"accuracy":1,"grid":[]},"4":{"wpm":1,"accuracy":1,"grid":[0]}}');
  assert.deepEqual(Object.keys(loadDaily()), ['4']);
});

test('the shared result has the numbers and a link, but not the text', () => {
  const result = { day: 12, wpm: 68.4, accuracy: 97.12, grid: [0, 1, 2], streak: 5, url: 'https://example.com/d' };
  assert.equal(
    dailyShareText(result),
    'TypeMaster Daily #12\n🟩🟨🟥\n68 WPM, 97.1% accuracy\n🔥 5-day streak\nCan you beat me? https://example.com/d',
  );
  assert.ok(!dailyShareText({ ...result, streak: 1 }).includes('streak'));
});
