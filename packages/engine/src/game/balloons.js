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

/*
 * Special balloons, each from a certain level on. `share` is how many of the
 * new balloons are of that kind. Only plain and double ones cost a life at the top.
 */
export const BALLOON_KINDS = {
  gold: { level: 2, share: 0.09, points: 50, speed: 1.5 }, // worth more, but quick
  double: { level: 3, share: 0.15, points: 10, speed: 1 }, // changes its letter once
  bomb: { level: 4, share: 0.13, points: 0, speed: 1 }, // must be left alone
  ice: { level: 5, share: 0.05, points: 10, speed: 1.2 }, // slows everything down
  heart: { level: 5, share: 0.05, points: 10, speed: 1.3 }, // gives a life back
};
const PLAIN = { points: 10, speed: 1 };
const MAX_BOMBS = 2;
const SLOW_MS = 4000;
const SLOW_SPEED = 0.35;
const DOUBLE_DROP = 0.08; // how far a double balloon falls back after its first letter

const POPS_PER_LEVEL = 10;
const STREAK_PER_MULTIPLIER = 10;
const MAX_MULTIPLIER = 5;
const WRONG_KEY_LIFT = 0.03; // so that pressing every key at once doesn't pay
const MAX_STEP_MS = 100; // a stutter must not jump balloons to the top
const POP_MS = 350;
const POSITIONS_TRIED = 6;

/** An easy start, then clearly faster with each level: about 3.5 times as fast by level 10, the limit. */
export const riseTime = (level, speed = 1) => Math.max(2300, 8000 * 0.87 ** (level - 1)) / speed;
export const spawnInterval = (level, speed = 1) => Math.max(330, 1200 * 0.86 ** (level - 1)) / speed;

export const balloonLevel = (popped) => 1 + Math.floor(popped / POPS_PER_LEVEL);
export const balloonMultiplier = (streak) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_PER_MULTIPLIER));

export function createBalloonGame(difficulty = 'medium') {
  return {
    difficulty,
    balloons: [], // { id, letter, kind, x: 0 left to 1 right, y: 1 bottom to 0 top }
    bursts: [], // popped balloons still being shown, with their points and age
    nextId: 1,
    untilSpawn: 0,
    slowMs: 0, // time left of an ice balloon's effect
    lives: BALLOON_LIVES,
    livesLost: 0,
    score: 0,
    popped: 0,
    streak: 0, // balloons popped without a wrong key or a miss
    bestStreak: 0,
    correct: 0, // keys
    incorrect: 0,
  };
}

export const isBalloonGameOver = (state) => state.lives <= 0;

/** A letter that isn't on screen, so each key pops one balloon at most. */
function pickLetter(balloons, letters, random) {
  const free = [...letters].filter((letter) => !balloons.some((balloon) => balloon.letter === letter));
  return free.length > 0 ? free[Math.floor(random() * free.length)] : null;
}

/** A plain balloon, or one of the special ones the level allows. */
function pickKind({ balloons, lives }, level, random) {
  let roll = random();
  for (const [kind, { level: from, share }] of Object.entries(BALLOON_KINDS)) {
    if (level < from) continue;
    if (kind === 'heart' && lives >= BALLOON_LIVES) continue;
    if (kind === 'bomb' && balloons.filter((b) => b.kind === 'bomb').length >= MAX_BOMBS) continue;
    if (roll < share) return kind;
    roll -= share;
  }
  return 'plain';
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
  const pace = state.slowMs > 0 ? step * SLOW_SPEED : step;
  const level = balloonLevel(state.popped);
  const { letters, speed } = BALLOON_DIFFICULTIES[state.difficulty];

  const rise = pace / riseTime(level, speed);
  const moved = state.balloons.map((b) => ({ ...b, y: b.y - rise * (BALLOON_KINDS[b.kind] ?? PLAIN).speed }));
  const balloons = moved.filter((b) => b.y > 0);
  const missed = moved.filter((b) => b.y <= 0 && (b.kind === 'plain' || b.kind === 'double')).length;
  const next = {
    ...state,
    balloons,
    bursts: state.bursts.map((b) => ({ ...b, age: b.age + step })).filter((b) => b.age < POP_MS),
    untilSpawn: state.untilSpawn - pace,
    slowMs: Math.max(0, state.slowMs - step),
    lives: Math.max(0, state.lives - missed),
    livesLost: state.livesLost + missed,
    streak: missed > 0 ? 0 : state.streak,
  };
  if (isBalloonGameOver(next)) return next;

  // Nothing left to pop means no reason to wait.
  if (next.untilSpawn <= 0 || balloons.every((b) => b.kind === 'bomb')) {
    const letter = pickLetter(balloons, letters, random);
    if (letter) {
      const kind = pickKind(next, level, random);
      next.balloons = [...balloons, { id: state.nextId, letter, kind, x: pickPosition(balloons, random), y: 1 }];
      next.nextId = state.nextId + 1;
      next.untilSpawn = spawnInterval(level, speed);
    }
  }
  return next;
}

/** One key. Capitals don't matter, and anything but a letter is ignored. */
export function pressBalloonKey(state, char, random = Math.random) {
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

  const others = state.balloons.filter((b) => b !== balloon);
  if (balloon.kind === 'bomb') {
    return {
      ...state,
      balloons: others,
      bursts: [...state.bursts, { ...balloon, points: 0, age: 0 }],
      lives: state.lives - 1,
      livesLost: state.livesLost + 1,
      incorrect: state.incorrect + 1,
      streak: 0,
    };
  }

  const points = (BALLOON_KINDS[balloon.kind] ?? PLAIN).points * balloonMultiplier(state.streak);
  const streak = state.streak + 1;
  const next = {
    ...state,
    score: state.score + points,
    correct: state.correct + 1,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };

  const secondLetter =
    balloon.kind === 'double' && pickLetter(state.balloons, BALLOON_DIFFICULTIES[state.difficulty].letters, random);
  if (secondLetter) {
    const changed = { ...balloon, kind: 'plain', letter: secondLetter, y: Math.min(1, balloon.y + DOUBLE_DROP) };
    return { ...next, balloons: state.balloons.map((b) => (b === balloon ? changed : b)) };
  }
  return {
    ...next,
    balloons: others,
    bursts: [...state.bursts, { ...balloon, points, age: 0 }],
    popped: state.popped + 1,
    slowMs: balloon.kind === 'ice' ? SLOW_MS : state.slowMs,
    lives: balloon.kind === 'heart' ? Math.min(BALLOON_LIVES, state.lives + 1) : state.lives,
  };
}

export const balloonAccuracy = ({ correct, incorrect }) => calculateAccuracy(correct, correct + incorrect);
