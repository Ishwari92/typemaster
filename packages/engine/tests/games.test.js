import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSSES, BOSS_HEARTS, MEMORY_LIVES, RACE_WORDS, answerMemory, bossAccuracy, checkMemory, createBossFight, createMemoryGame, createRace,
  decodeRace, encodeRace, ghostProgress, isBossFightOver, isMemoryGameOver, memoryRound, paceGhost, pressBossKey, pressRaceKey,
  raceAccuracy, raceText, raceWpm, stepBoss,
} from '../src/index.js';

const pick = (kind) => (kind === 'attack' ? 'sword' : 'hide');
const hit = (state, keys) => [...keys].reduce((s, key) => pressBossKey(s, key, pick), state);
const run = (state, ms) => {
  let s = state;
  for (let t = 0; t < ms; t += 50) s = stepBoss(s, 50);
  return s;
};

test('boss: the first letter chooses between attacking and blocking', () => {
  const start = createBossFight('normal', pick);
  const attacked = hit(start, 'Sword');
  assert.equal(attacked.hp, BOSSES[0].hp - 5);
  assert.equal(attacked.score, 50);
  assert.equal(hit(start, 'h').target, 'block');
  const charged = run(start, 4000);
  assert.ok(charged.charge > 0.3);
  assert.equal(hit(charged, 'hide').charge, 0);
  assert.ok(hit(charged, 'sword').charge > 0.3, 'an attack leaves the charge');
});

test('boss: wrong keys end the combo but keep the word', () => {
  const state = hit(createBossFight('normal', pick), 'swordswx');
  assert.equal(state.combo, 0);
  assert.equal(state.typed, 2);
  assert.equal(state.incorrect, 1);
  assert.equal(hit(state, ' 1').incorrect, 1, 'only letters count');
  assert.ok(Math.abs(bossAccuracy(state) - 87.5) < 1e-9);
});

test('boss: a full charge costs a heart, and three lose the fight', () => {
  const start = createBossFight('normal', pick);
  assert.equal(run(start, BOSSES[0].chargeMs + 50).hearts, BOSS_HEARTS - 1);
  const lost = run(start, BOSSES[0].chargeMs * 3 + 200);
  assert.ok(isBossFightOver(lost) && !lost.won);
  assert.equal(hit(lost, 'sword'), lost);
  assert.equal(run(createBossFight('easy', pick), BOSSES[0].chargeMs * 1.5).hearts, BOSS_HEARTS);
});

test('boss: beating every boss wins', () => {
  let state = createBossFight('normal', pick);
  const seen = new Set();
  for (let i = 0; i < 500 && !state.won; i += 1) {
    seen.add(state.stage);
    state = hit(state, 'sword');
  }
  assert.ok(state.won);
  assert.equal(seen.size, BOSSES.length);
});

const LIST = ['the', 'and', 'house', 'river', 'stone', 'cloud'];

test('race: a seed always gives the same words', () => {
  const text = raceText(42, LIST);
  assert.equal(text, raceText(42, LIST));
  assert.notEqual(text, raceText(43, LIST));
  assert.equal(text.split(' ').length, RACE_WORDS);
});

test('race: only right keys move on, and every word gets a time', () => {
  let race = createRace('ab c');
  race = pressRaceKey(race, 'x', 50);
  assert.equal(race.startedAt, null);
  for (const [key, now] of [['a', 100], ['x', 150], ['b', 200], [' ', 300], ['c', 400]]) race = pressRaceKey(race, key, now);
  assert.deepEqual(race.times, [100, 300]);
  assert.ok(race.finished);
  assert.equal(raceAccuracy(race), 80);
});

test('race: ghosts move steadily and finish at their speed', () => {
  const text = raceText(7, LIST);
  const times = paceGhost(60, text);
  assert.ok(Math.abs(raceWpm(text, times.at(-1)) - 60) < 1e-9);
  assert.equal(ghostProgress(times, 0), 0);
  assert.equal(ghostProgress(times, 1e9), 1);
  let previous = 0;
  for (let ms = 0; ms < times.at(-1); ms += 97) {
    const now = ghostProgress(times, ms);
    assert.ok(now >= previous && now < 1);
    previous = now;
  }
});

test('race: a run survives the link, and made-up links are refused', () => {
  const run1 = { seed: 4294967295, times: paceGhost(55, raceText(4294967295, LIST)) };
  const back = decodeRace(encodeRace(run1), LIST);
  assert.equal(back.seed, run1.seed);
  back.times.forEach((time, i) => assert.ok(Math.abs(time - run1.times[i]) <= 10));
  const fast = encodeRace({ seed: 1, times: Array.from({ length: RACE_WORDS }, (_, i) => (i + 1) * 10) });
  for (const bad of ['', 'x', fast, `${encodeRace(run1)}.1`, encodeRace(run1).replace(/\.\w+$/, '.0'), encodeRace(run1).replace(/\.\w+$/, '.-1')]) {
    assert.equal(decodeRace(bad, LIST), null, bad);
  }
});

test('memory: phrases grow, and mistakes cost lives', () => {
  assert.equal(memoryRound(1).words, 2);
  assert.ok(memoryRound(5).showMs > memoryRound(1).showMs);
  assert.ok(checkMemory('red house', '  Red   house ').passed);
  assert.deepEqual(checkMemory('red house', 'red horse').words.map((w) => w.correct), [true, false]);
  assert.ok(!checkMemory('red house', 'red house too').passed);
  assert.ok(!checkMemory('red house', '').passed);
  let game = answerMemory(createMemoryGame(), true);
  assert.deepEqual(game, { round: 2, lives: MEMORY_LIVES, longest: 2 });
  for (let i = 0; i < MEMORY_LIVES; i += 1) game = answerMemory(game, false);
  assert.ok(isMemoryGameOver(game));
  assert.equal(game.longest, 2);
});
