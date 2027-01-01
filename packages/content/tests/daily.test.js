import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeText } from '@typemaster/engine';
import { createTestFor, dailyChallenge } from '../src/index.js';

const WEEKS = 8;
const days = Array.from({ length: WEEKS * 7 }, (_, i) => dailyChallenge(i + 1));

test('every daily text can be typed on any English keyboard and has a fair length', () => {
  for (const { text, theme } of days) {
    assert.match(text, /^[\x20-\x7e]+$/, text);
    assert.equal(text, normalizeText(text));
    assert.ok(!/ {2}|^ | $/.test(text), text);
    assert.ok(text.length >= 80 && text.length <= 180, `${theme}, ${text.length}: ${text}`);
  }
});

test('a day always gives the same text, and texts come back after seven weeks at the earliest', () => {
  assert.deepEqual(dailyChallenge(12), dailyChallenge(12));
  assert.equal(new Set(days.slice(0, 49).map((d) => d.text)).size, 49);
});

test('themes match their weekday and live up to their name', () => {
  assert.equal(dailyChallenge(1).theme, 'Figures Friday');
  for (const { day, theme, text, author } of days) {
    const weekday = new Date(2027, 0, day).toLocaleDateString('en', { weekday: 'long' });
    assert.ok(theme.endsWith(weekday), `${theme} on ${weekday}`);
    if (weekday === 'Monday') assert.match(text, /^[a-z ]+$/);
    if (weekday === 'Wednesday') assert.ok([...'jqxz'].every((letter) => text.toLowerCase().includes(letter)), text);
    if (weekday === 'Thursday') assert.ok(author);
    if (weekday === 'Friday') assert.ok(text.match(/\d/g).length >= 6, text);
    if (weekday === 'Saturday') assert.ok(text.match(/[^\w\s]/g).length >= 8, text);
  }
});

test('the challenge becomes a test of exactly its text', () => {
  const { text } = dailyChallenge(3);
  const daily = createTestFor({ mode: 'daily', language: 'en' }, { customText: text });
  assert.equal(daily.words.join(' '), text);
  assert.equal(daily.source.text, text);
});
