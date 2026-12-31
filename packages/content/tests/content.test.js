import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTest, countCorrect, findUntypeable, moreWords, needsMoreWords, normalizeText, separatorKey, typingReducer,
} from '@typemaster/engine';
import {
  CODE_LANGUAGES, DIFFICULTIES, LANGUAGES, createTestFor, focusFor, quoteLength, quoteLengthsFor, wordOptions,
} from '../src/index.js';
import { QUOTES } from '../src/quotes.js';
import { SNIPPETS } from '../src/snippets.js';

const base = {
  mode: 'words', amount: 25, language: 'en', difficulty: 'medium', punctuation: false, numbers: false, quoteLength: 'any', codeLanguage: 'python',
};

/** Types a test perfectly, one key at a time, as a person would. */
function complete(state) {
  let s = state;
  let now = 0;
  for (let guard = 0; s.status !== 'finished' && guard < 5000; guard += 1) {
    const index = s.typed.length - 1;
    const char = s.words[index][s.typed[index].length] ?? separatorKey(s, index);
    s = typingReducer(s, { type: 'char', char, now: (now += 40) });
  }
  return s;
}

function assertPerfect(state, label) {
  const done = complete(state);
  assert.equal(done.status, 'finished', label);
  assert.equal(done.incorrect, 0, label);
  assert.equal(countCorrect(done), done.log.length, label);
  assert.ok(Object.values(analyzeTest(done).words).every(([, errors]) => errors === 0), label);
}

test('every language and difficulty has usable word lists', () => {
  for (const language of Object.keys(LANGUAGES)) {
    for (const difficulty of Object.keys(DIFFICULTIES)) {
      const { wordList } = wordOptions({ language, difficulty });
      const label = `${language} ${difficulty}`;
      assert.ok(wordList.length >= 50, `${label}: ${wordList.length}`);
      assert.equal(new Set(wordList).size, wordList.length, `${label} repeats a word`);
      assert.ok(wordList.every((w) => /^[\p{Script=Latin}']+$/u.test(w) && w === normalizeText(w)), label);
    }
  }
});

test('hard words are longer than easy ones', () => {
  const mean = (list) => list.reduce((n, w) => n + w.length, 0) / list.length;
  for (const language of Object.keys(LANGUAGES)) {
    const [easy, medium, hard] = ['easy', 'medium', 'hard'].map((difficulty) => mean(wordOptions({ language, difficulty }).wordList));
    assert.ok(easy < medium && medium < hard, language);
  }
});

test('word tests can be completed in every language and difficulty', () => {
  for (const language of Object.keys(LANGUAGES)) {
    for (const difficulty of Object.keys(DIFFICULTIES)) {
      assertPerfect(createTestFor({ ...base, language, difficulty }), `${language} ${difficulty}`);
    }
  }
});

test('expert always includes punctuation and numbers', () => {
  const { words } = createTestFor({ ...base, amount: 100, difficulty: 'expert' });
  assert.ok(words.some((w) => /\d/.test(w)) && words.some((w) => /[.,?!]/.test(w)));
});

test('timed tests are extended from the same word list', () => {
  const state = createTestFor({ ...base, mode: 'time', amount: 15, language: 'de', difficulty: 'hard' });
  const { wordList } = wordOptions({ language: 'de', difficulty: 'hard' });
  assert.ok([...state.words, ...moreWords(state)].every((w) => wordList.includes(w)));
  assert.equal(needsMoreWords(state), false);
});

test('every quote and snippet is typeable, unique and can be completed', () => {
  const items = [...QUOTES, ...SNIPPETS];
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  for (const { id, text } of items) {
    assert.deepEqual(findUntypeable(text), [], id);
    assert.equal(normalizeText(text), text, id);
    assertPerfect(createTestFor({ ...base, mode: 'custom' }, { customText: text }), id);
  }
  for (const quote of QUOTES) assert.ok(quote.author && quote.work && LANGUAGES[quote.language], quote.id);
});

test('quotes respect language and length, and do not repeat back to back', () => {
  for (const language of Object.keys(LANGUAGES)) {
    for (const length of quoteLengthsFor(language)) {
      const config = { ...base, mode: 'quote', language, quoteLength: length };
      let previousId;
      for (let i = 0; i < 20; i += 1) {
        const { source } = createTestFor(config, { previousId });
        assert.equal(source.language, language);
        if (length !== 'any') assert.equal(quoteLength(source), length);
        if (length === 'any') assert.notEqual(source.id, previousId);
        previousId = source.id;
      }
    }
  }
});

test('code comes in the chosen language, with a choice in each', () => {
  for (const codeLanguage of Object.keys(CODE_LANGUAGES)) {
    const first = createTestFor({ ...base, mode: 'code', codeLanguage });
    const second = createTestFor({ ...base, mode: 'code', codeLanguage }, { previousId: first.source.id });
    assert.equal(first.source.language, codeLanguage);
    assert.notEqual(first.source.id, second.source.id);
    assert.ok(first.separators.some((s) => s.startsWith('\n')));
  }
});

test('weak-key practice works in every language, with and without data', () => {
  const weakSpots = { chars: [{ key: 'e', rate: 12 }, { key: 'z', rate: 9 }, { key: ',', rate: 8 }], words: [] };
  for (const language of Object.keys(LANGUAGES)) {
    const config = { ...base, mode: 'weak', language };
    const practice = createTestFor(config, { weakSpots });
    assert.deepEqual(practice.source.keys.map(({ key }) => key), ['e', 'z', ','], language);
    assert.ok(practice.words.every((word) => /[ez,]/.test(word)), language);
    assert.deepEqual(findUntypeable(practice.words.join(' ')), [], language);
    assertPerfect(practice, language);

    const plain = createTestFor(config, { weakSpots: null });
    assert.equal(plain.config.mode, 'weak');
    assert.deepEqual(plain.source.keys, []);
    assertPerfect(plain, language);
  }
});

test('there are enough words for the rare letters', () => {
  const letters = { en: 'jqxz', es: 'kwxyzñ', fr: 'kwxyzç', de: 'jqxyöüß' };
  for (const [language, keys] of Object.entries(letters)) {
    for (const key of keys) {
      const { words } = createTestFor({ ...base, mode: 'weak', language }, { weakSpots: { chars: [{ key, rate: 9 }], words: [] } });
      assert.ok(new Set(words).size >= 3, `${language} ${key}`);
    }
  }
  assert.deepEqual(focusFor('en', { chars: [{ key: 'ñ', rate: 9 }], words: [] }).keys, []);
});
