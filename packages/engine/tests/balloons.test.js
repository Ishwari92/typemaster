import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BALLOON_LIVES, balloonAccuracy, balloonMultiplier, createBalloonGame, isBalloonGameOver, pressBalloonKey, riseTime,
  spawnInterval, stepBalloons,
} from '../src/index.js';

const gameWith = (letters, y = 0.9) => ({
  ...createBalloonGame(),
  balloons: [...letters].map((letter, i) => ({ id: i + 1, letter, x: 0.5, y })),
  nextId: letters.length + 1,
  untilSpawn: 1e9,
});
const press = (state, keys) => [...keys].reduce(pressBalloonKey, state);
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
  // Popped before they can rise far, so points are possible, but never a bonus.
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
  assert.ok(riseTime(1) >= 10000, 'a slow start');
  assert.ok(riseTime(10) < riseTime(1) / 3, 'fast later');
  assert.equal(riseTime(100), riseTime(200));
  assert.ok(spawnInterval(3) < spawnInterval(1));
  assert.ok(riseTime(1, 1.4) < riseTime(1));
  assert.deepEqual([9, 10, 500].map(balloonMultiplier), [1, 2, 5]);
});
