import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSSES } from '@typemaster/engine';
import { RACE_WORD_LIST, memoryPhrase, pickBossWord } from '../src/index.js';

test('every boss has enough words for any first letter', () => {
  for (let stage = 0; stage < BOSSES.length; stage += 1) {
    for (const kind of ['attack', 'block']) {
      for (const not of [null, ...'abcdefghijklmnopqrstuvwxyz']) {
        const words = new Set(Array.from({ length: 200 }, (_, i) => pickBossWord(kind, stage, not, () => i / 200)));
        assert.ok(words.size >= 20, `${kind} ${stage} ${not}: ${words.size}`);
        for (const word of words) assert.ok(/^[a-z]{3,}$/.test(word) && word[0] !== not, word);
      }
    }
  }
});

test('race and memory words are plain and different', () => {
  assert.ok(RACE_WORD_LIST.length >= 100);
  assert.ok(RACE_WORD_LIST.every((word) => /^[a-z]{2,8}$/.test(word)));
  const phrase = memoryPhrase(12).split(' ');
  assert.equal(new Set(phrase).size, 12);
});
