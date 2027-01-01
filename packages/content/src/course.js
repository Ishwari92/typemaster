import { strokeFor } from '@typemaster/engine';
import { common } from './words/en.js';
import { RARE } from './words/rare.js';

/*
 * The touch typing course, for US QWERTY. Each lesson adds a few keys, and its
 * text uses only keys taught so far. Ids are saved with a learner's progress, so
 * they must not change.
 */
const MAX_LINE = 36;
const LINES = 4;
const MIN_WORDS = 6;
const MAX_WORD = 8;

const HOME_WORDS = `
  all fall ask sad flask salad lad lass fad dad alas asks falls add adds lads ads fads
  had has half hall gas glass flag glad dash flash shall slash hash gash sash gala saga
`.trim().split(/\s+/);

const NAMES = `
  Anna Asia Brazil Carlos China David Delhi Egypt Emma France Greece Rome Sara Spain Tom Turkey Victor Wales Zoe
  Hanna India Italy Japan John Kenya Laura London Maria Mumbai Nepal Nora Oslo Paris Peru Poland Uma Yusuf
`.trim().split(/\s+/);

const SENTENCES = [
  'Maria walks to the market on Monday.',
  'The train to London leaves at noon.',
  'Please send the letter to David today.',
  'We saw a quiet lake north of Oslo.',
  'John and Emma made soup for lunch.',
  'The old clock in Paris still works.',
  'Keep your hands low and relaxed.',
  'Nora reads a few pages every night.',
  'Rain fell on the roof all morning.',
  'Zoe packed six boxes of green apples.',
];

const PUNCTUATED = [
  "Where's the key? It's by the door!",
  "Don't worry, it isn't far to walk.",
  'Is this a well-known song? Yes!',
  "That's a first-class idea, isn't it?",
  'Stop! Did you lock the back door?',
  "We're late; let's take the next bus.",
  'Who left this half-empty cup here?',
  "I can't wait to see the new house!",
];

const MIXED = [
  'Flight 408 leaves from gate 27 at 6.',
  "It's 15 km to Delhi; we'll be there by 9.",
  'Room 309 has 12 chairs and 4 tables.',
  'Did Emma really run 26 miles in 2019?',
  'Call us on 555-0134 before 8, please.',
  'The box holds 72 eggs, not 60!',
  'John was born on 30 May 1987.',
  'Add 250 g of flour and 3 eggs.',
];

const UNITS = [
  {
    title: 'Home row',
    lessons: [
      ['home-fj', 'F and J', 'fj', 'Rest your index fingers on F and J. Feel the small bumps: they mark your starting place.'],
      ['home-dk', 'D and K', 'dk', 'Your middle fingers rest next to the index fingers.'],
      ['home-sl', 'S and L', 'sl', 'Ring fingers now. Keep the other fingers touching their keys.'],
      ['home-a', 'A and ;', 'a;', 'The little fingers finish the home row: A on the left, semicolon on the right.'],
      ['home-gh', 'G and H', 'gh', 'Each index finger reaches one key inwards, then returns to its bump.'],
      ['home-review', 'Home row words', '', 'Everything so far, without looking down.'],
    ],
  },
  {
    title: 'Top row',
    lessons: [
      ['top-ei', 'E and I', 'ei', 'Middle fingers reach up, and come back to D and K.'],
      ['top-ru', 'R and U', 'ru', 'Index fingers reach up, and come back to F and J.'],
      ['top-to', 'T and O', 'to', 'T is a longer reach for the left index finger. O belongs to the right ring finger.'],
      ['top-wy', 'W and Y', 'wy', 'W is for the left ring finger. Y is the longest reach for the right index finger.'],
      ['top-qp', 'Q and P', 'qp', 'Little fingers reach up. Keep your wrists still.'],
      ['top-review', 'Two rows together', '', 'Words from both rows.'],
    ],
  },
  {
    title: 'Bottom row',
    lessons: [
      ['bottom-vn', 'V and N', 'vn', 'Index fingers reach down. N is down and to the left of J.'],
      ['bottom-bm', 'B and M', 'bm', 'B is a stretch for the left index finger. M is just below J.'],
      ['bottom-c', 'C and comma', 'c,', 'Middle fingers curl down.'],
      ['bottom-x', 'X and period', 'x.', 'Ring fingers curl down.'],
      ['bottom-z', 'Z and slash', 'z/', 'Little fingers curl down. These are the last keys on the letter rows.'],
      ['bottom-review', 'The whole alphabet', '', 'You know every letter now. Aim for an even rhythm, not speed.'],
    ],
  },
  {
    title: 'Capitals and punctuation',
    lessons: [
      ['caps-left', 'Capitals, left hand', 'QWERTASDFGZXCVB', 'Hold the right Shift with your right little finger, then press the letter with your left hand.'],
      ['caps-right', 'Capitals, right hand', 'YUIOPHJKLNM', 'Hold the left Shift with your left little finger, then press the letter with your right hand.'],
      ['caps-sentences', 'Sentences', '', 'Capitals and periods in real sentences.'],
      ['marks', 'Everyday punctuation', "'-?!", "The right little finger types ' and -. For ? and ! hold the opposite Shift."],
    ],
  },
  {
    title: 'Numbers',
    lessons: [
      ['numbers-middle', '4, 5, 6 and 7', '4567', 'Index fingers reach two rows up: 4 and 5 on the left, 6 and 7 on the right.'],
      ['numbers-outer', '2, 3, 8 and 9', '2389', 'Middle fingers take 3 and 8, ring fingers take 2 and 9.'],
      ['numbers-ends', '1 and 0', '10', 'The little fingers take both ends of the row.'],
      ['final', 'Everything together', '', 'Letters, capitals, punctuation and numbers. This is real typing.'],
    ],
  },
];

const known = new Set(' ');
/** Every lesson in order, with the keys taught up to and including it. */
export const LESSONS = UNITS.flatMap(({ title: unit, lessons }) =>
  lessons.map(([id, title, keys, tip]) => {
    [...keys].forEach((key) => known.add(key));
    return { id, unit, title, keys: [...keys], tip, known: new Set(known) };
  }),
).map((lesson, i) => ({ ...lesson, number: i + 1 }));
export const COURSE_UNITS = UNITS.map(({ title }) => title);

const WORDS = [...new Set([...HOME_WORDS, ...common, ...RARE.en])].filter((w) => w.length > 1 && w.length <= MAX_WORD);
const isLetter = (key) => /[a-z]/.test(key);
const pick = (list, random) => list[Math.floor(random() * list.length)];

/** Joins tokens from `next` into lines that fit, never the same token twice in a row. */
function fillLine(next, max = MAX_LINE) {
  let line = '';
  let last = null;
  for (let tries = 0; tries < 200; tries += 1) {
    const token = next();
    if (token === last) continue;
    if (line.length + 1 + token.length > max) break;
    line = line ? `${line} ${token}` : token;
    last = token;
  }
  return line;
}

const repeat = (char, n) => char.repeat(n);

/** "fff jjj fj jf": the new keys on their own. */
function keyDrill([a, b]) {
  return [repeat(a, 3), repeat(b, 3), repeat(a, 2) + b, repeat(b, 2) + a, a + b + a, b + a + b, repeat(a, 3), repeat(b, 3), a + b + b].join(' ');
}

/** Short groups that mix a new key with known ones. */
const group = (keys, others, length, random) => {
  const chars = Array.from({ length }, () => pick(others, random));
  chars[Math.floor(random() * length)] = pick(keys, random);
  return chars.join('');
};

/** Puts a punctuation mark where it is normally typed. */
function withMark(word, mark, other) {
  return mark === '/' ? `${word}/${other}` : word + mark;
}

function letterLesson({ keys, known: taught }, random) {
  const letters = [...taught].filter(isLetter);
  const usable = WORDS.filter((word) => [...word].every((char) => taught.has(char)));
  const fresh = keys.filter(isLetter);
  const mark = keys.find((key) => !isLetter(key));
  const trained = fresh.length > 0 ? usable.filter((word) => fresh.some((key) => word.includes(key))) : usable;

  const wordLine = () =>
    fillLine(() => {
      const word = pick(trained.length > 0 && random() < 0.75 ? trained : usable, random);
      return mark && random() < 0.4 ? withMark(word, mark, pick(usable, random)) : word;
    });
  const groupLine = (length) => fillLine(() => group(keys.length > 0 ? keys : letters, letters, length, random));
  const hasWords = usable.length >= MIN_WORDS && trained.length >= 2;

  if (keys.length === 0) return Array.from({ length: LINES }, wordLine);
  return [keyDrill(keys), groupLine(3), ...[4, 5].map((length) => (hasWords ? wordLine() : groupLine(length)))];
}

function capitalLesson({ keys }, random) {
  const names = NAMES.filter((name) => keys.includes(name[0]));
  const words = WORDS.filter((word) => word.length > 2 && keys.includes(word[0].toUpperCase()));
  const capital = () => {
    const word = pick(words, random);
    return word[0].toUpperCase() + word.slice(1);
  };
  const drill = () => {
    const key = pick(keys, random);
    return key + key.toLowerCase() + key;
  };
  return [
    fillLine(drill),
    fillLine(() => pick(names, random)),
    ...Array.from({ length: 2 }, () => fillLine(() => (random() < 0.5 ? pick(names, random) : capital()))),
  ];
}

function numberLesson({ keys, known: taught }, random) {
  const digits = [...taught].filter((key) => /\d/.test(key));
  const words = WORDS.filter((word) => word.length > 2 && word.length < 7);
  const numberOf = () => group(keys, digits, 2 + Math.floor(random() * 2), random);
  return [
    fillLine(() => pick(keys, random).repeat(3)),
    fillLine(numberOf),
    ...Array.from({ length: 2 }, () => fillLine(() => `${numberOf()} ${pick(words, random)}`)),
  ];
}

function sentences(list, random) {
  const left = [...list];
  return Array.from({ length: LINES }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
}

/** New text for a lesson, as lines. It differs each time, so repeating a lesson isn't reciting it. */
export function lessonLines(lesson, random = Math.random) {
  if (lesson.id === 'caps-sentences') return sentences(SENTENCES, random);
  if (lesson.id === 'marks') return sentences(PUNCTUATED, random);
  if (lesson.id === 'final') return sentences(MIXED, random);
  if (lesson.id.startsWith('caps')) return capitalLesson(lesson, random);
  if (lesson.id.startsWith('numbers')) return numberLesson(lesson, random);
  return letterLesson(lesson, random);
}

/** Each new key with the finger that presses it. */
export const lessonFingers = ({ keys }) => keys.map((char) => ({ char, ...strokeFor(char) }));
