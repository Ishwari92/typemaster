import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { describeConfig, formatPracticeTime } from '../src/utils/format.js';
import { loadConfig, sanitizeConfig, sanitizeHistory, sanitizeSettings } from '../src/utils/storage.js';

const KEY = 'typemaster:history';
const result = (id, completedAt = 1) => ({
  id, completedAt, config: { mode: 'time', amount: 30 },
  correct: 90, incorrect: 10, total: 100, durationMs: 30000, wpm: 36, rawWpm: 40, accuracy: 90,
});
const details = { chars: { a: [1, 0, 100] }, words: {}, samples: [60] };
const ids = (history) => history.map((r) => r.id);

let store;
let run = 0;

beforeEach(async () => {
  const data = new Map();
  globalThis.localStorage = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
  globalThis.indexedDB = new IDBFactory();
  // A fresh module per test, because it caches its connection.
  store = await import(`../src/utils/historyStore.js?run=${(run += 1)}`);
});

test('saved values are sanitized', () => {
  assert.deepEqual(sanitizeHistory([{ id: 'x' }, null, 4]), []);
  assert.deepEqual(sanitizeHistory('junk'), []);
  assert.equal(sanitizeSettings({ fontSize: 900, theme: 'pink' }).fontSize, 40);
  assert.equal(sanitizeConfig({ mode: 'time', amount: 25 }).amount, 30);
  const upgraded = sanitizeConfig({ mode: 'words', amount: 50, punctuation: true, numbers: false });
  assert.deepEqual([upgraded.mode, upgraded.amount, upgraded.language, upgraded.difficulty], ['words', 50, 'en', 'medium']);
  assert.equal(sanitizeConfig({ mode: 'code', codeLanguage: 'cobol' }).codeLanguage, 'javascript');
});

test('version 1 history migrates intact, then the old copy goes', async () => {
  const old = [result('a', 1), result('b', 2), result('c', 3)];
  localStorage.setItem(KEY, JSON.stringify(old));
  assert.deepEqual(await store.loadHistory(), old);
  assert.equal(localStorage.getItem(KEY), null);
  assert.deepEqual(await store.loadHistory(), old);
});

test('results written by an old tab are merged without duplicates', async () => {
  await store.addResult(result('a', 1), details);
  localStorage.setItem(KEY, JSON.stringify([result('a', 1), result('b', 2)]));
  assert.deepEqual(ids(await store.loadHistory()), ['a', 'b']);
});

test('custom mode is not restored without its text', () => {
  localStorage.setItem('typemaster:config', JSON.stringify({ mode: 'custom', amount: 30 }));
  assert.equal(loadConfig().mode, 'time');
  localStorage.setItem('typemaster:customText', JSON.stringify('some text'));
  assert.equal(loadConfig().mode, 'custom');
});

test('results from before modes existed are still described', () => {
  assert.equal(describeConfig({ mode: 'time', amount: 30, punctuation: true, numbers: false }), '30 seconds, punctuation');
});

test('corrupt old history is ignored', async () => {
  localStorage.setItem(KEY, '{broken');
  assert.deepEqual(await store.loadHistory(), []);
});

test('saving twice keeps one result; order is by date', async () => {
  await store.addResult(result('late', 9), details);
  await store.addResult(result('early', 1), details);
  assert.deepEqual(ids(await store.addResult(result('late', 9), details)), ['early', 'late']);
});

test('without IndexedDB, LocalStorage is used and later migrated', async () => {
  const real = globalThis.indexedDB;
  globalThis.indexedDB = { open: () => { throw new Error('blocked'); } };
  localStorage.setItem(KEY, JSON.stringify([result('a', 1)]));
  assert.deepEqual(ids(await store.loadHistory()), ['a']);
  assert.deepEqual(ids(await store.addResult(result('b', 2), details)), ['a', 'b']);
  assert.equal(JSON.parse(localStorage.getItem(KEY)).length, 2);

  globalThis.indexedDB = real;
  assert.deepEqual(ids(await store.loadHistory()), ['a', 'b']);
  assert.equal(localStorage.getItem(KEY), null);
});

test('a failed migration keeps the old copy', async () => {
  localStorage.setItem(KEY, JSON.stringify([result('a', 1)]));
  const { IDBObjectStore } = await import('fake-indexeddb');
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = () => { throw new Error('quota'); };
  try {
    assert.deepEqual(ids(await store.loadHistory()), ['a']);
  } finally {
    IDBObjectStore.prototype.put = put;
  }
  assert.equal(JSON.parse(localStorage.getItem(KEY)).length, 1);
});

test('details load for the results that have them', async () => {
  await store.addResult(result('a', 1), details);
  await store.addResult(result('b', 2), null);
  assert.deepEqual(await store.loadDetails(['b', 'a', 'missing']), [{ id: 'a', ...details }]);
  await store.clearHistory();
  assert.deepEqual(await store.loadDetails(['a']), []);
});

test('practice time is readable', () => {
  assert.deepEqual([45000, 60000, 3599000, 11100000].map(formatPracticeTime), ['45s', '1m', '1h 0m', '3h 5m']);
});

test('clearing removes every copy', async () => {
  await store.addResult(result('a', 1), details);
  localStorage.setItem(KEY, JSON.stringify([result('b', 2)]));
  await store.clearHistory();
  assert.deepEqual(await store.loadHistory(), []);
});
