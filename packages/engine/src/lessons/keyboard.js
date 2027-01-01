/*
 * Which finger presses which key, on a US QWERTY keyboard. Used to guide
 * touch typing lessons.
 */
export const KEY_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const FINGER_KEYS = {
  'left little': '`1qaz',
  'left ring': '2wsx',
  'left middle': '3edc',
  'left index': '4rfv5tgb',
  'right index': '6yhn7ujm',
  'right middle': '8ik,',
  'right ring': '9ol.',
  'right little': "0p;/-['=]\\",
};
export const FINGERS = Object.keys(FINGER_KEYS);

const FINGER_OF = Object.fromEntries(
  Object.entries(FINGER_KEYS).flatMap(([finger, keys]) => [...keys].map((key) => [key, finger])),
);

const SHIFTED = Object.fromEntries(
  [...'~!@#$%^&*()_+{}|:"<>?'].map((char, i) => [char, '`1234567890-=[]\\;\',./'[i]]),
);

export const fingerOf = (key) => FINGER_OF[key] ?? null;

/** How to type a character: its key, the finger, and the Shift key of the other hand if needed. */
export function strokeFor(char) {
  if (char === ' ') return { key: ' ', finger: 'thumb', shift: null };
  const lower = char.toLowerCase();
  const key = SHIFTED[char] ?? lower;
  const finger = fingerOf(key);
  if (!finger) return null;
  const needsShift = char in SHIFTED || char !== lower;
  return { key, finger, shift: needsShift ? (finger.startsWith('left') ? 'right' : 'left') : null };
}
