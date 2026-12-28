import { calculateAccuracy } from '../scoring/calculations.js';

/*
 * The balloon game. Balloons rise with one letter each, and pressing the letter
 * pops the balloon. One that reaches the top costs a life.
 *
 * These are plain functions from one state to the next. The caller supplies the
 * time that has passed and the randomness.
 */
export const BALLOON_LIVES = 3;
export const BALLOON_DIFFICULTIES = {
  easy: { letters: 'asdfghjkl', speed: 0.8 }, // the home row
  medium: { letters: 'abcdefghijklmnopqrstuvwxyz', speed: 1 },
  hard: { letters: 'abcdefghijklmnopqrstuvwxyz', speed: 1.4 },
};
const POPS_PER_LEVEL = 10;
const STREAK_PER_MULTIPLIER = 10;
const MAX_MULTIPLIER = 5;
const POINTS = 10;
const WRONG_KEY_LIFT = 0.03; // so that pressing every key at once doesn't pay
const MAX_STEP_MS = 100; // a stutter must not jump balloons to the top
const POP_MS = 350;
const POSITIONS_TRIED = 6;

/** A slow start, then clearly faster with each level: about 3.5 times as fast by level 10, the limit. */
export const riseTime = (level, speed = 1) => Math.max(3100, 11000 * 0.87 ** (level - 1)) / speed;
export const spawnInterval = (level, speed = 1) => Math.max(430, 1900 * 0.85 ** (level - 1)) / speed;

export const balloonLevel = (popped) => 1 + Math.floor(popped / POPS_PER_LEVEL);
export const balloonMultiplier = (streak) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_PER_MULTIPLIER));

export function createBalloonGame(difficulty = 'medium') {
  return {
    difficulty,
    balloons: [], // { id, letter, x: 0 left to 1 right, y: 1 bottom to 0 top }
    bursts: [], // popped balloons still being shown, with their points and age
    nextId: 1,
    untilSpawn: 0,
    lives: BALLOON_LIVES,
    score: 0,
    popped: 0,
    streak: 0, // balloons popped without a wrong key or a miss
    bestStreak: 0,
    incorrect: 0,
  };
}

export const isBalloonGameOver = (state) => state.lives <= 0;

/** A letter that isn't on screen, so each key pops one balloon at most. */
function pickLetter(balloons, letters, random) {
  const free = [...letters].filter((letter) => !balloons.some((balloon) => balloon.letter === letter));
  return free.length > 0 ? free[Math.floor(random() * free.length)] : null;
}

/** Tries a few places and takes the one furthest from balloons still near the bottom. */
function pickPosition(balloons, random) {
  const near = balloons.filter((balloon) => balloon.y > 0.5);
  let best = { x: 0.5, distance: -1 };
  for (let i = 0; i < POSITIONS_TRIED; i += 1) {
    const x = random();
    const distance = Math.min(1, ...near.map((balloon) => Math.abs(balloon.x - x)));
    if (distance > best.distance) best = { x, distance };
  }
  return best.x;
}

/** Moves the game on by `ms`. */
export function stepBalloons(state, ms, random = Math.random) {
  if (isBalloonGameOver(state)) return state;
  const step = Math.min(ms, MAX_STEP_MS);
  const level = balloonLevel(state.popped);
  const { letters, speed } = BALLOON_DIFFICULTIES[state.difficulty];

  const rise = step / riseTime(level, speed);
  const balloons = state.balloons.map((b) => ({ ...b, y: b.y - rise })).filter((b) => b.y > 0);
  const missed = state.balloons.length - balloons.length;
  const next = {
    ...state,
    balloons,
    bursts: state.bursts.map((b) => ({ ...b, age: b.age + step })).filter((b) => b.age < POP_MS),
    untilSpawn: state.untilSpawn - step,
    lives: Math.max(0, state.lives - missed),
    streak: missed > 0 ? 0 : state.streak,
  };
  if (isBalloonGameOver(next)) return next;

  // Nothing left to pop means no reason to wait.
  if (next.untilSpawn <= 0 || balloons.length === 0) {
    const letter = pickLetter(balloons, letters, random);
    if (letter) {
      next.balloons = [...balloons, { id: state.nextId, letter, x: pickPosition(balloons, random), y: 1 }];
      next.nextId = state.nextId + 1;
      next.untilSpawn = spawnInterval(level, speed);
    }
  }
  return next;
}

/** One key. Capitals don't matter, and anything but a letter is ignored. */
export function pressBalloonKey(state, char) {
  const letter = char.toLowerCase();
  if (isBalloonGameOver(state) || !/^[a-z]$/.test(letter)) return state;

  const balloon = state.balloons.find((b) => b.letter === letter);
  if (!balloon) {
    return {
      ...state,
      incorrect: state.incorrect + 1,
      streak: 0,
      balloons: state.balloons.map((b) => ({ ...b, y: b.y - WRONG_KEY_LIFT })),
    };
  }
  const points = POINTS * balloonMultiplier(state.streak);
  const streak = state.streak + 1;
  return {
    ...state,
    balloons: state.balloons.filter((b) => b !== balloon),
    bursts: [...state.bursts, { ...balloon, points, age: 0 }],
    score: state.score + points,
    popped: state.popped + 1,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };
}

export const balloonAccuracy = ({ popped, incorrect }) => calculateAccuracy(popped, popped + incorrect);
