import { generateWords } from '../generators/wordGenerator.js';

/*
 * Pure state machine for a typing test. It knows nothing about React or the
 * DOM: timestamps arrive with each action, which keeps timing testable.
 *
 * Scoring
 * - correct:   characters that are right in the text as it stands now. Deleting
 *              one removes its credit, so retyping can't inflate WPM.
 * - incorrect: every wrong keystroke, including ones corrected later.
 * - total:     correct + incorrect.
 *
 * Log
 * - Every input that had an effect is recorded as [ms since start, input].
 *   Replaying the log over the same words rebuilds the exact same test.
 */

const TIMED_BUFFER = 80;
const EXTEND_THRESHOLD = 50;
const MAX_EXTRA_CHARS = 10;

/** Log entries for the two deletions; everything else is the typed character. */
export const BACKSPACE = '\b';
export const DELETE_WORD = '\x17';

let sequence = 0;
const createId = () => `${Date.now().toString(36)}-${(sequence += 1)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * `separators[i]` is what follows word i: a space (the default), or a line break
 * plus the next line's indentation, which is filled in for the typist.
 * Without `words`, random ones are generated using `wordOptions`.
 */
export function createTest(config, words, { separators = null, source = null, wordOptions = null } = {}) {
  return {
    id: createId(),
    config,
    words: words ?? generateWords(config.mode === 'words' ? config.amount : TIMED_BUFFER, { ...config, ...wordOptions }),
    wordOptions,
    separators,
    source,
    typed: [''],
    incorrect: 0,
    log: [],
    status: 'idle',
    startedAt: null,
    finishedAt: null,
  };
}

export const timeLimit = (config) => (config.mode === 'time' ? config.amount * 1000 : null);

/** Timed tests never run dry: top the word list up well before the end. */
export const needsMoreWords = (state) =>
  state.config.mode === 'time' && state.words.length - state.typed.length < EXTEND_THRESHOLD;

export const moreWords = (state) =>
  generateWords(TIMED_BUFFER, { ...state.config, ...state.wordOptions }, state.words.at(-1));

/** The key that ends word `index`: a space or a line break. */
export const separatorKey = ({ separators }, index) => separators?.[index]?.[0] ?? ' ';

export function countCorrect({ words, typed }) {
  let correct = 0;
  typed.forEach((entry, i) => {
    const word = words[i];
    for (let c = 0; c < entry.length && c < word.length; c += 1) {
      if (entry[c] === word[c]) correct += 1;
    }
    const spaceTyped = i < typed.length - 1;
    if (spaceTyped && entry.length >= word.length) correct += 1;
  });
  return correct;
}

// Rounded down so that a replay can never land past the time limit.
const record = (state, input, now) => ({
  ...state,
  log: [...state.log, [Math.floor(now - state.startedAt), input]],
});

const replaceCurrent = (typed, value) => [...typed.slice(0, -1), value];

function finish(state, finishedAt) {
  return { ...state, status: 'finished', finishedAt };
}

function typeChar(state, char, now) {
  const index = state.typed.length - 1;
  const word = state.words[index];
  const current = state.typed[index];
  const isLastWord = index === state.words.length - 1;

  const separator = separatorKey(state, index);
  const isBreak = char === ' ' || char === '\n';

  if (isBreak && current === '') return state; // stray or doubled space
  if (char === '\n' && separator !== '\n') return state; // Enter only ends lines

  let next = state.status === 'idle' ? { ...state, status: 'running', startedAt: now } : state;

  const limit = timeLimit(state.config);
  if (limit !== null && now - next.startedAt >= limit) {
    return finish(next, next.startedAt + limit);
  }
  next = record(next, char, now);

  // A space where a line should end falls through and counts as a wrong character.
  if (char === separator) {
    const skipped = current.length < word.length;
    const scored = skipped ? { ...next, incorrect: next.incorrect + 1 } : next;
    if (isLastWord) return state.config.mode === 'time' ? scored : finish(scored, now);
    return { ...scored, typed: [...scored.typed, ''] };
  }

  const wrong = char !== word[current.length];
  const value =
    current.length < word.length + MAX_EXTRA_CHARS ? current + char : current;
  const updated = {
    ...next,
    typed: replaceCurrent(next.typed, value),
    incorrect: next.incorrect + (wrong ? 1 : 0),
  };
  const complete = state.config.mode !== 'time' && isLastWord && value.length >= word.length;
  return complete ? finish(updated, now) : updated;
}

function backspace(state, now) {
  const current = state.typed.at(-1);
  if (current === '' && state.typed.length === 1) return state;
  const typed =
    current === '' ? state.typed.slice(0, -1) : replaceCurrent(state.typed, current.slice(0, -1));
  return record({ ...state, typed }, BACKSPACE, now);
}

function deleteWord(state, now) {
  if (state.typed.at(-1) === '' && state.typed.length === 1) return state;
  // At the start of a word, step back and clear the previous one.
  const typed =
    state.typed.at(-1) === '' && state.typed.length > 1 ? state.typed.slice(0, -1) : state.typed;
  return record({ ...state, typed: replaceCurrent(typed, '') }, DELETE_WORD, now);
}

export function typingReducer(state, action) {
  if (action.type === 'reset') return action.test;
  if (state.status === 'finished') return state;

  switch (action.type) {
    case 'char':
      return typeChar(state, action.char, action.now);
    case 'backspace':
      return backspace(state, action.now);
    case 'deleteWord':
      return deleteWord(state, action.now);
    case 'expire': {
      const limit = timeLimit(state.config);
      if (state.status !== 'running' || limit === null) return state;
      return finish(state, state.startedAt + limit);
    }
    case 'extend':
      return needsMoreWords(state) ? { ...state, words: [...state.words, ...action.words] } : state;
    default:
      return state;
  }
}
