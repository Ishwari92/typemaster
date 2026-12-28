import { calculateAccuracy } from '../scoring/calculations.js';

/*
 * The bubble game. Words rise in bubbles, and typing a word pops its bubble. A
 * bubble that reaches the top costs a life.
 *
 * These are plain functions from one state to the next. The caller supplies the
 * time that has passed, the words and the randomness.
 */
export const BUBBLE_LIVES = 3;
const POPS_PER_LEVEL = 10;
const STREAK_PER_MULTIPLIER = 5;
const MAX_MULTIPLIER = 5;
const MAX_STEP_MS = 100; // a stutter must not jump bubbles to the top
const POP_MS = 350;
const POSITIONS_TRIED = 6;

const lower = (text) => text.toLowerCase();
const initial = (word) => lower([...word][0]);

/** Longer words get more time. Everything speeds up with each level, to a limit. */
export const riseTime = (word, level) => Math.max(4500, (9000 + 450 * word.length) * 0.93 ** (level - 1));
export const spawnInterval = (level) => Math.max(900, 2600 * 0.92 ** (level - 1));

export const bubbleLevel = (popped) => 1 + Math.floor(popped / POPS_PER_LEVEL);
export const bubbleMultiplier = (streak) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_PER_MULTIPLIER));

export function createBubbleGame() {
  return {
    bubbles: [], // { id, word, x: 0 left to 1 right, y: 1 bottom to 0 top }
    bursts: [], // popped bubbles still being shown, with their points and age
    targetId: null, // the bubble being typed
    typed: 0, // how many of its letters are done
    nextId: 1,
    untilSpawn: 0,
    elapsedMs: 0,
    lives: BUBBLE_LIVES,
    score: 0,
    popped: 0,
    streak: 0, // bubbles popped without a mistake or a miss
    bestStreak: 0,
    correct: 0,
    incorrect: 0,
  };
}

export const isBubbleGameOver = (state) => state.lives <= 0;
export const bubbleTarget = (state) => state.bubbles.find((bubble) => bubble.id === state.targetId) ?? null;

/** Picks a word whose first letter isn't on screen, so the first key always chooses one bubble. */
function pickWord(bubbles, words, random) {
  const taken = new Set(bubbles.map((bubble) => initial(bubble.word)));
  const free = words.filter((word) => !taken.has(initial(word)));
  return free.length > 0 ? free[Math.floor(random() * free.length)] : null;
}

/** Tries a few places and takes the one furthest from bubbles still near the bottom. */
function pickPosition(bubbles, random) {
  const near = bubbles.filter((bubble) => bubble.y > 0.5);
  let best = { x: 0.5, distance: -1 };
  for (let i = 0; i < POSITIONS_TRIED; i += 1) {
    const x = random();
    const distance = Math.min(1, ...near.map((bubble) => Math.abs(bubble.x - x)));
    if (distance > best.distance) best = { x, distance };
  }
  return best.x;
}

/** Moves the game on by `ms`. */
export function stepBubbles(state, ms, { words, random = Math.random }) {
  if (isBubbleGameOver(state)) return state;
  const step = Math.min(ms, MAX_STEP_MS);
  const level = bubbleLevel(state.popped);

  const moved = state.bubbles.map((bubble) => ({ ...bubble, y: bubble.y - step / riseTime(bubble.word, level) }));
  const bubbles = moved.filter((bubble) => bubble.y > 0);
  const missed = moved.length - bubbles.length;
  const next = {
    ...state,
    bubbles,
    bursts: state.bursts.map((b) => ({ ...b, age: b.age + step })).filter((b) => b.age < POP_MS),
    elapsedMs: state.elapsedMs + step,
    untilSpawn: state.untilSpawn - step,
    lives: Math.max(0, state.lives - missed),
    streak: missed > 0 ? 0 : state.streak,
  };
  if (!bubbles.some((bubble) => bubble.id === state.targetId)) Object.assign(next, { targetId: null, typed: 0 });
  if (isBubbleGameOver(next)) return next;

  // Nothing left to type means no reason to wait.
  if (next.untilSpawn <= 0 || bubbles.length === 0) {
    const word = pickWord(bubbles, words, random);
    if (word) {
      next.bubbles = [...bubbles, { id: state.nextId, word, x: pickPosition(bubbles, random), y: 1 }];
      next.nextId = state.nextId + 1;
      next.untilSpawn = spawnInterval(level);
    }
  }
  return next;
}

/** One typed letter. Capitals don't matter, and a wrong letter keeps the progress so far. */
export function typeBubble(state, char) {
  if (isBubbleGameOver(state) || char.trim() === '') return state; // a space after a word is habit, not a mistake
  const target = bubbleTarget(state) ?? state.bubbles.find((bubble) => initial(bubble.word) === lower(char));
  const letters = target ? [...target.word] : [];
  if (!target || lower(letters[state.typed]) !== lower(char)) {
    return { ...state, incorrect: state.incorrect + 1, streak: 0 };
  }

  const typed = state.typed + 1;
  const hit = { ...state, targetId: target.id, typed, correct: state.correct + 1 };
  if (typed < letters.length) return hit;

  const points = letters.length * 10 * bubbleMultiplier(state.streak);
  const streak = state.streak + 1;
  return {
    ...hit,
    targetId: null,
    typed: 0,
    bubbles: state.bubbles.filter((bubble) => bubble.id !== target.id),
    bursts: [...state.bursts, { ...target, points, age: 0 }],
    score: state.score + points,
    popped: state.popped + 1,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
  };
}

/** Lets go of the current bubble, to type another one first. */
export const releaseBubble = (state) => (state.targetId === null ? state : { ...state, targetId: null, typed: 0 });

export function summarizeBubbles({ score, popped, bestStreak, correct, incorrect }) {
  return {
    score,
    popped,
    bestStreak,
    accuracy: calculateAccuracy(correct, correct + incorrect),
  };
}
