import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { RACE_WORD_LIST } from '@typemaster/content';
import { paceGhost, raceText } from '@typemaster/engine';
import { GAME_PATHS, breadcrumbs } from '../src/site/pages.js';
import { loadGames, saveGame } from '../src/utils/gameStorage.js';

test('game scores are kept apart, and damaged ones are ignored', (t) => {
  const store = new Map();
  const before = globalThis.localStorage;
  const fake = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true });
  t.after(() => Object.defineProperty(globalThis, 'localStorage', { value: before, configurable: true, writable: true }));

  const empty = { boss: { difficulty: 'normal', best: { easy: 0, normal: 0, hard: 0 } }, race: null, memory: 0 };
  assert.deepEqual(loadGames(), empty);
  saveGame('memory', 6);
  saveGame('boss', { difficulty: 'hard', best: { easy: 0, normal: 0, hard: 900 } });
  saveGame('race', { seed: 9, times: paceGhost(50, raceText(9, RACE_WORD_LIST)) });
  const games = loadGames();
  assert.equal(games.memory, 6);
  assert.equal(games.boss.best.hard, 900);
  assert.equal(games.race.seed, 9);
  store.set('typemaster:games', '{"boss":{"difficulty":"x","best":{"easy":"1"}},"race":"1.2","memory":-3}');
  assert.deepEqual(loadGames(), empty);
});

test('every game is on the games page and leads back to it', () => {
  const overview = readFileSync(new URL('../src/content/game/typing-games.jsx', import.meta.url), 'utf8');
  for (const path of GAME_PATHS) {
    assert.ok(overview.includes(`path: '${path}'`), path);
    assert.equal(breadcrumbs(path)[1].path, '/typing-games');
  }
});

test('every picture is used and described', () => {
  const folder = (name) => new URL(`../src/${name}/`, import.meta.url);
  const code = readdirSync(folder('content'), { recursive: true })
    .filter((file) => String(file).endsWith('.jsx'))
    .map((file) => readFileSync(new URL(String(file).replaceAll('\\', '/'), folder('content')), 'utf8'))
    .join('\n');
  for (const image of readdirSync(folder('images'))) assert.ok(code.includes(`images/${image}'`), image);
  for (const [tag] of code.matchAll(/<Shot\b[^>]*>/g)) assert.match(tag, /alt="[^"]{20,}"/);
});
