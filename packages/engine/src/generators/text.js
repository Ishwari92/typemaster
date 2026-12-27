export const MAX_TEXT_LENGTH = 5000;

/** Swaps characters that keyboards don't have for the ones they do. */
export function normalizeText(text) {
  return text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/[‐‑‒–—―−]/g, '-')
    .replace(/…/g, '...')
    .replace(/\t/g, '  ')
    .replace(/[^\S\n]/g, ' ')
    .replace(/[\p{Cc}\p{Cf}]/gu, (char) => (char === '\n' ? char : ''));
}

// Scored one code unit per key press, so these can't be compared correctly yet:
// combining marks, characters outside the basic plane (emoji), scripts entered
// through an input method, and right-to-left scripts.
const UNTYPEABLE =
  /[\p{M}\u{10000}-\u{10FFFF}]|\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|\p{Script=Arabic}|\p{Script=Hebrew}|\p{Script=Devanagari}/gu;

/** Distinct characters in the text that the app can't score yet. */
export const findUntypeable = (text) => [...new Set(normalizeText(text).match(UNTYPEABLE) ?? [])];

/** Splits text into words and separators, keeping line breaks and indentation. */
export function parseText(text) {
  const lines = normalizeText(text)
    .split('\n')
    .map((line) => line.trimEnd());
  const indentOf = (line) => line.length - line.trimStart().length;
  const margin = Math.min(...lines.filter(Boolean).map(indentOf));

  const words = [];
  const separators = [];
  let blankLine = false;
  for (const line of lines) {
    if (line === '') {
      blankLine = true;
      continue;
    }
    if (words.length > 0) {
      separators[words.length - 1] = `\n${blankLine ? '\n' : ''}${' '.repeat(indentOf(line) - margin)}`;
    }
    blankLine = false;
    for (const word of line.trim().split(/ +/)) {
      words.push(word);
      separators.push(' ');
    }
  }
  return { words, separators };
}
