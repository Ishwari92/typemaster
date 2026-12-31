/*
 * Practice for weak keys: ordinary words chosen because they contain the keys
 * a person misses. Takes the output of findWeakSpots().
 */
const MAX_KEYS = 6;
const MAX_WORDS = 6;
const WEAK_WORD_RATE = 0.2;
const CANDIDATES = 3;
const RECENT = 6;

const PAIRS = { '(': ')', '[': ']', '{': '}', '<': '>' };
const CLOSERS = Object.fromEntries(Object.entries(PAIRS).map(([open, close]) => [close, open]));

const pick = (list, random) => list[Math.floor(random() * list.length)];
const capitalize = (word) => word[0].toUpperCase() + word.slice(1);
const isLetter = (key) => /^\p{L}$/u.test(key);
const isCapital = (key) => key !== key.toLowerCase();

function wordsFor(key, wordList) {
  if (!isLetter(key)) return wordList;
  if (isCapital(key)) return wordList.filter((word) => word[0].toUpperCase() === key);
  return wordList.filter((word) => word.includes(key));
}

/**
 * What to practice in a language: its weakest keys that some word can train, and
 * weak words that belong to it. Space and Enter are left out, as every text has them.
 */
export function practiceFocus(weakSpots, wordList) {
  const known = new Set(wordList);
  return {
    keys: (weakSpots?.chars ?? [])
      .filter(({ key }) => key.trim() !== '' && wordsFor(key, wordList).length > 0)
      .slice(0, MAX_KEYS)
      .map(({ key, rate }) => ({ key, rate })),
    words: (weakSpots?.words ?? [])
      .map(({ key }) => key)
      .filter((word) => known.has(word))
      .slice(0, MAX_WORDS),
  };
}

/** Puts a digit or a mark where it is normally typed. */
function withKey(word, key, random) {
  if (isLetter(key)) return isCapital(key) ? capitalize(word) : word;
  if (/\d/.test(key)) {
    const digits = Array.from({ length: 1 + Math.floor(random() * 3) }, () => 1 + Math.floor(random() * 9));
    digits[Math.floor(random() * digits.length)] = key;
    return digits.join('');
  }
  if (PAIRS[key]) return key + word + PAIRS[key];
  if (CLOSERS[key]) return CLOSERS[key] + word + key;
  if (key === '"' || key === "'" || key === '`') return key + word + key;
  if (key === '¿') return `¿${word}?`;
  if (key === '¡') return `¡${word}!`;
  if ('#@$'.includes(key)) return key + word;
  return word + key;
}

/** `count` words that take turns between the weak keys, with weak words mixed in. */
export function generatePractice(count, { keys, words }, wordList, random = Math.random) {
  const pools = keys.map(({ key }) => ({ key, words: wordsFor(key, wordList) }));
  const letters = keys.map(({ key }) => key).filter((key) => isLetter(key) && !isCapital(key));
  const weakLetters = (word) => letters.filter((letter) => word.includes(letter)).length;
  const recent = [];
  const fresh = (list) => {
    const unused = list.filter((word) => !recent.includes(word));
    return unused.length > 0 ? unused : list.filter((word) => word !== recent.at(-1));
  };

  const result = [];
  for (let turn = 0; result.length < count; ) {
    const weakWords = fresh(words);
    const usesWord = weakWords.length > 0 && (pools.length === 0 || random() < WEAK_WORD_RATE);
    let word;
    if (usesWord) {
      word = pick(weakWords, random);
      result.push(word);
    } else if (pools.length === 0) {
      word = pick(fresh(wordList), random); // a single weak word can't follow itself
      result.push(word);
    } else {
      const pool = pools[turn % pools.length];
      turn += 1;
      const options = fresh(pool.words);
      const list = options.length > 0 ? options : fresh(wordList);
      const candidates = Array.from({ length: CANDIDATES }, () => pick(list, random));
      word = candidates.reduce((best, w) => (weakLetters(w) > weakLetters(best) ? w : best));
      result.push(options.length > 0 ? withKey(word, pool.key, random) : word);
    }
    recent.push(word);
    if (recent.length > RECENT) recent.shift();
  }
  return result;
}
