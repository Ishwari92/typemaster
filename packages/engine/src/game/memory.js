/*
 * The memory game. A phrase is shown for a moment, then typed from memory. Each
 * round adds a word.
 */
export const MEMORY_LIVES = 3;
const FIRST_WORDS = 2;

export const memoryRound = (round) => {
  const words = FIRST_WORDS + round - 1;
  return { words, showMs: 1000 + words * 600 };
};

const split = (text) => text.toLowerCase().trim().split(/\s+/).filter(Boolean);

/** Compares word by word, by place. Capitals and extra spaces don't matter. */
export function checkMemory(phrase, typed) {
  const expected = split(phrase);
  const given = split(typed);
  const words = expected.map((word, i) => ({ word, typed: given[i] ?? '', correct: word === given[i] }));
  return { words, passed: given.length === expected.length && words.every((w) => w.correct) };
}

export function createMemoryGame() {
  return { round: 1, lives: MEMORY_LIVES, longest: 0 }; // longest: words remembered at once
}

export const isMemoryGameOver = (game) => game.lives <= 0;

/** After an answer: on to a longer phrase, or the same length again with a life less. */
export const answerMemory = (game, passed) =>
  passed
    ? { ...game, round: game.round + 1, longest: memoryRound(game.round).words }
    : { ...game, lives: game.lives - 1 };
