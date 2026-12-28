import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BUBBLE_LIVES, bubbleMultiplier, bubbleTarget, createBubbleGame, isBubbleGameOver, releaseBubble, riseTime,
  spawnInterval, stepBubbles, summarizeBubbles, typeBubble,
} from '../src/index.js';

const gameWith = (...words) => ({
  ...createBubbleGame(),
  bubbles: words.map((word, i) => ({ id: i + 1, word, x: 0.5, y: 0.9 })),
  nextId: words.length + 1,
  untilSpawn: 1e9,
});
const type = (state, text) => [...text].reduce(typeBubble, state);
const options = { words: ['apple', 'bird', 'cloud', 'door'], random: () => 0.5 };

test('the first letter chooses a bubble and the last one pops it', () => {
  let game = type(gameWith('apple', 'bird'), 'bir');
  assert.equal(bubbleTarget(game).word, 'bird');
  game = typeBubble(game, 'd');
  assert.deepEqual(game.bubbles.map((b) => b.word), ['apple']);
  assert.equal(game.score, 40);
  assert.equal(game.popped, 1);
  assert.equal(bubbleTarget(game), null);
});

test('a wrong letter counts, ends the streak and keeps the progress', () => {
  let game = type(gameWith('apple', 'bird'), 'birdapx');
  assert.equal(game.incorrect, 1);
  assert.equal(game.streak, 0);
  assert.equal(game.typed, 2);
  game = type(game, 'ple');
  assert.equal(game.popped, 2);
  assert.equal(game.bestStreak, 1);
});

test('capitals, accents and a space after the word', () => {
  const game = type(gameWith('Übung', 'été'), 'übung ÉTÉ');
  assert.equal(game.popped, 2);
  assert.equal(game.incorrect, 0);
});

test('letting go of a bubble allows another to be typed', () => {
  const game = type(releaseBubble(type(gameWith('apple', 'bird'), 'ap')), 'bird');
  assert.deepEqual(game.bubbles.map((b) => b.word), ['apple']);
});

test('bubbles that reach the top cost lives until the game is over', () => {
  let game = createBubbleGame();
  let steps = 0;
  while (!isBubbleGameOver(game) && steps < 10000) {
    game = stepBubbles(game, 50, options);
    steps += 1;
  }
  assert.equal(game.lives, 0);
  assert.ok(game.elapsedMs > riseTime('bird', 1), 'nobody loses before the first bubble could rise');
  assert.equal(stepBubbles(game, 50, options), game);
  assert.equal(type(game, 'apple'), game);
});

test('missing the bubble being typed frees the keyboard', () => {
  const start = gameWith('apple', 'bird');
  start.bubbles[0].y = 0.001;
  const game = stepBubbles(type(start, 'ap'), 50, options);
  assert.equal(game.lives, BUBBLE_LIVES - 1);
  assert.equal(type(game, 'bird').popped, 1);
});

test('words on screen never share a first letter', () => {
  let game = createBubbleGame();
  const words = ['ant', 'arm', 'Ape', 'bee', 'cat'];
  for (let i = 0; i < 400 && !isBubbleGameOver(game); i += 1) {
    game = stepBubbles(game, 50, { words });
    const initials = game.bubbles.map((b) => b.word[0].toLowerCase());
    assert.equal(new Set(initials).size, initials.length);
  }
});

test('a long pause between frames moves bubbles only a little', () => {
  const game = stepBubbles(gameWith('apple'), 60000, options);
  assert.ok(game.bubbles[0].y > 0.85);
});

test('it gets faster up to a limit, and streaks multiply points', () => {
  assert.ok(riseTime('apple', 3) < riseTime('apple', 1));
  assert.equal(riseTime('apple', 100), riseTime('apple', 200));
  assert.ok(spawnInterval(3) < spawnInterval(1));
  assert.equal(bubbleMultiplier(4), 1);
  assert.equal(bubbleMultiplier(5), 2);
  assert.equal(bubbleMultiplier(500), 5);
});

test('the summary uses the same accuracy as typing tests', () => {
  const summary = summarizeBubbles({ ...createBubbleGame(), correct: 250, incorrect: 10 });
  assert.equal(summary.accuracy.toFixed(1), '96.2');
});
