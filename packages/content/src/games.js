import { common, advanced } from './words/en.js';

const plain = (list, min, max) => [
  ...new Set(list.filter((word) => word.length >= min && word.length <= max && /^[a-z]+$/.test(word))),
];

/** Words of the ghost race. Changing this list changes the words behind links already shared. */
export const RACE_WORD_LIST = plain(common, 2, 8);

const BLOCK = plain(common, 3, 4);
const ATTACK = [
  plain(common, 3, 5),
  plain(common, 4, 6),
  plain(common, 5, 8),
  plain([...common, ...advanced], 6, 9),
  plain(advanced, 7, 11),
];

/** A word for the boss battle, not starting with the letter `not`. */
export function pickBossWord(kind, stage, not, random = Math.random) {
  const list = (kind === 'block' ? BLOCK : ATTACK[stage]).filter((word) => word[0] !== not);
  return list[Math.floor(random() * list.length)];
}

const MEMORY = plain(common, 3, 7);
/** Different words, so that the order is all there is to remember. */
export function memoryPhrase(count, random = Math.random) {
  const words = new Set();
  while (words.size < count) words.add(MEMORY[Math.floor(random() * MEMORY.length)]);
  return [...words].join(' ');
}
