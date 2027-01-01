import { calculateAccuracy } from '../scoring/calculations.js';

/*
 * The boss battle. Two words are on offer: one attacks, the other blocks. The
 * first letter typed chooses between them. The boss charges up all the time and
 * strikes when it is full, and only a block empties the charge.
 *
 * Plain functions from one state to the next. `pick(kind, stage, not)` supplies
 * a word that doesn't start with the letter `not`.
 */
export const BOSS_HEARTS = 3;
export const BOSS_DIFFICULTIES = { easy: 1.7, normal: 1, hard: 0.7 }; // how long a charge takes
export const BOSSES = [
  { name: 'Inky', hp: 40, chargeMs: 10000 },
  { name: 'Grumblor', hp: 65, chargeMs: 9000 },
  { name: 'Hexa', hp: 95, chargeMs: 8000 },
  { name: 'Magmaw', hp: 130, chargeMs: 7000 },
  { name: 'Lord Typo', hp: 180, chargeMs: 6000 },
];
const WORDS_PER_BONUS = 4;
const MAX_BONUS = 3;
const HEART_BONUS = 250;
const MAX_STEP_MS = 100;

export const bossBonus = (combo) => Math.min(MAX_BONUS, 1 + Math.floor(combo / WORDS_PER_BONUS));

function words(stage, pick) {
  const attack = pick('attack', stage, null);
  return { attack, block: pick('block', stage, attack[0]) };
}

export function createBossFight(difficulty, pick) {
  return {
    difficulty,
    stage: 0,
    hp: BOSSES[0].hp,
    charge: 0, // 0 to 1
    hearts: BOSS_HEARTS,
    ...words(0, pick),
    target: null, // 'attack' or 'block', once the first letter is typed
    typed: 0,
    combo: 0, // words in a row without a wrong key
    score: 0,
    correct: 0,
    incorrect: 0,
    strikes: 0, // times the boss has hit
    last: null, // what the last finished word did: { kind, amount, id }
    won: false,
  };
}

export const isBossFightOver = (state) => state.won || state.hearts <= 0;

/** Moves the fight on by `ms`. */
export function stepBoss(state, ms) {
  if (isBossFightOver(state)) return state;
  const chargeMs = BOSSES[state.stage].chargeMs * BOSS_DIFFICULTIES[state.difficulty];
  const charge = state.charge + Math.min(ms, MAX_STEP_MS) / chargeMs;
  if (charge < 1) return { ...state, charge };
  return { ...state, charge: 0, hearts: state.hearts - 1, strikes: state.strikes + 1, combo: 0 };
}

function finishWord(state, pick) {
  const { target, stage } = state;
  const id = (state.last?.id ?? 0) + 1;
  const combo = state.combo + 1;
  if (target === 'block') {
    const block = pick('block', stage, state.attack[0]);
    return { ...state, block, target: null, typed: 0, combo, charge: 0, last: { kind: 'block', amount: 0, id } };
  }

  const amount = state.attack.length * bossBonus(state.combo);
  const hit = { ...state, target: null, typed: 0, combo, score: state.score + amount * 10, last: { kind: 'attack', amount, id } };
  if (amount < state.hp) return { ...hit, hp: state.hp - amount, attack: pick('attack', stage, state.block[0]) };
  if (stage === BOSSES.length - 1) return { ...hit, hp: 0, won: true, score: hit.score + state.hearts * HEART_BONUS };
  return { ...hit, stage: stage + 1, hp: BOSSES[stage + 1].hp, charge: 0, ...words(stage + 1, pick) };
}

/** One key. A wrong one ends the combo, and the word waits for the right one. */
export function pressBossKey(state, char, pick) {
  const letter = char.toLowerCase();
  if (isBossFightOver(state) || !/^[a-z]$/.test(letter)) return state;
  const target = state.target ?? ['attack', 'block'].find((kind) => state[kind][0] === letter) ?? null;
  if (!target || state[target][state.typed] !== letter) return { ...state, incorrect: state.incorrect + 1, combo: 0 };
  const next = { ...state, target, typed: state.typed + 1, correct: state.correct + 1 };
  return next.typed === next[target].length ? finishWord(next, pick) : next;
}

export const bossAccuracy = ({ correct, incorrect }) => calculateAccuracy(correct, correct + incorrect);
