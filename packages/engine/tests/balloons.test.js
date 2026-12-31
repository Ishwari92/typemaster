import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BALLOON_KINDS, BALLOON_LIVES, balloonAccuracy, balloonMultiplier, createBalloonGame, isBalloonGameOver, pressBalloonKey, riseTime,
  spawnInterval, stepBalloons,
} from '../src/index.js';

const gameWith = (letters, y = 0.9, kind = 'plain') => ({
  ...createBalloonGame(),
  balloons: [...letters].map((letter, i) => ({ id: i + 1, letter, kind: i === 0 ? kind : 'plain', x: 0.5, y })),
  nextId: letters.length + 1,
  untilSpawn: 1e9,
});
const press = (state, keys) => [...keys].reduce((game, key) => pressBalloonKey(game, key), state);
const lettersOf = (state) => state.balloons.map((b) => b.letter).join('');

test('pressing a letter pops its balloon, in any order and either case', () => {
  const game = press(gameWith('abc'), 'Ba');
  assert.equal(lettersOf(game), 'c');
  assert.equal(game.score, 20);
  assert.equal(game.popped, 2);
});

test('a wrong letter ends the streak and lifts the balloons a little', () => {
  const game = press(gameWith('abc'), 'ax');
  assert.equal(game.incorrect, 1);
  assert.equal(game.streak, 0);
  assert.equal(game.bestStreak, 1);
  assert.ok(game.balloons.every((b) => b.y < 0.9 && b.y > 0.8));
  assert.equal(balloonAccuracy(game), 50);
});

test('other keys do nothing', () => {
  const game = gameWith('abc');
  assert.equal(press(game, ' 1;é'), game);
});

test('balloons that reach the top cost lives until the game is over', () => {
  let game = createBalloonGame();
  let ms = 0;
  while (!isBalloonGameOver(game) && ms < 100000) {
    game = stepBalloons(game, 50);
    ms += 50;
  }
  assert.equal(game.lives, 0);
  assert.ok(ms > riseTime(1));
  assert.equal(stepBalloons(game, 50), game);
  assert.equal(press(game, 'a'), game);
});

test('pressing every key at once loses the game', () => {
  let game = createBalloonGame();
  for (let i = 0; i < 2000 && !isBalloonGameOver(game); i += 1) {
    game = press(stepBalloons(game, 50), 'abcdefghijklmnopqrstuvwxyz');
  }
  assert.ok(balloonAccuracy(game) < 10);
  assert.ok(game.bestStreak < 10);
});

test('letters are never repeated on screen, and easy keeps to the home row', () => {
  let game = createBalloonGame('easy');
  for (let i = 0; i < 400 && !isBalloonGameOver(game); i += 1) {
    game = stepBalloons(game, 50);
    assert.match(lettersOf(game), /^[asdfghjkl]*$/);
    assert.equal(new Set(lettersOf(game)).size, game.balloons.length);
  }
});

test('missing a balloon costs one life and the streak', () => {
  const start = press(gameWith('abc', 0.5), 'a');
  start.balloons[0].y = 0.001;
  const game = stepBalloons(start, 50);
  assert.equal(game.lives, BALLOON_LIVES - 1);
  assert.equal(game.streak, 0);
});

test('a long pause between frames moves balloons only a little', () => {
  assert.ok(stepBalloons(gameWith('a'), 60000).balloons[0].y > 0.85);
});

test('it gets faster up to a limit, and streaks multiply points', () => {
  assert.ok(riseTime(1) >= 8000, 'an easy start');
  assert.ok(riseTime(10) < riseTime(1) / 3, 'fast later');
  assert.equal(riseTime(100), riseTime(200));
  assert.ok(spawnInterval(3) < spawnInterval(1));
  assert.ok(riseTime(1, 1.4) < riseTime(1));
  assert.deepEqual([9, 10, 500].map(balloonMultiplier), [1, 2, 5]);
});

test('pressing a bomb costs a life, and letting it go costs nothing', () => {
  const pressed = press(gameWith('ab', 0.5, 'bomb'), 'a');
  assert.equal(pressed.lives, BALLOON_LIVES - 1);
  assert.equal(pressed.score, 0);
  const left = stepBalloons(gameWith('ab', 0.001, 'bomb'), 1);
  assert.equal(left.lives, BALLOON_LIVES);
});

test('the last life can be lost to a bomb', () => {
  const game = press({ ...gameWith('ab', 0.5, 'bomb'), lives: 1 }, 'a');
  assert.ok(isBalloonGameOver(game));
});

test('a double balloon changes its letter, then pops', () => {
  const once = press(gameWith('ab', 0.5, 'double'), 'a');
  assert.equal(once.popped, 0);
  assert.equal(once.balloons.length, 2);
  const [changed] = once.balloons;
  assert.ok(!'ab'.includes(changed.letter));
  assert.ok(changed.y > 0.5);
  const twice = press(once, changed.letter);
  assert.equal(lettersOf(twice), 'b');
  assert.equal(twice.popped, 1);
  assert.equal(twice.score, 20);
});

test('gold is worth more and costs nothing when missed', () => {
  assert.equal(press(gameWith('a', 0.5, 'gold'), 'a').score, BALLOON_KINDS.gold.points);
  assert.equal(stepBalloons(gameWith('ab', 0.001, 'gold'), 100).lives, BALLOON_LIVES - 1, 'only the plain one counts');
});

test('ice slows the balloons, for a while', () => {
  const slow = press(gameWith('ab', 0.9, 'ice'), 'a');
  const fallen = (game) => 0.9 - stepBalloons(game, 100).balloons[0].y;
  assert.ok(fallen(slow) < fallen(gameWith('b')) / 2);
  let later = slow;
  for (let i = 0; i < 50; i += 1) later = stepBalloons(later, 100);
  assert.equal(later.slowMs, 0);
});

test('a heart gives a life back, up to the starting number', () => {
  assert.equal(press({ ...gameWith('ab', 0.5, 'heart'), lives: 1 }, 'a').lives, 2);
  assert.equal(press(gameWith('ab', 0.5, 'heart'), 'a').lives, BALLOON_LIVES);
});

test('special balloons wait for their level', () => {
  const kindsAt = (popped) => {
    const kinds = new Set();
    for (let i = 0; i < 3000; i += 1) {
      const [balloon] = stepBalloons({ ...createBalloonGame(), popped, lives: 2 }, 16).balloons;
      kinds.add(balloon.kind);
    }
    return [...kinds].sort();
  };
  assert.deepEqual(kindsAt(0), ['plain']);
  assert.deepEqual(kindsAt(10), ['gold', 'plain']);
  assert.deepEqual(kindsAt(100), ['plain', ...Object.keys(BALLOON_KINDS)].sort());
});
