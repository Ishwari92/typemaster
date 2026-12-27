import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sanitizeSettings } from '../src/utils/storage.js';
import { THEMES, isUnlocked } from '../src/utils/themes.js';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

function colorsOf(theme) {
  const block = css.match(new RegExp(`\\[data-theme='${theme}'\\] \\{([^}]*)\\}`))[1];
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, hex]) => [name, hex]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS = [
  ['text', 'bg', 7], ['muted', 'bg', 4.5], ['muted', 'raised', 4.5], ['untyped', 'bg', 4], ['accent', 'bg', 4.5],
  ['accent', 'raised', 4.5], ['on-accent', 'accent', 4.5], ['correct', 'bg', 4.5], ['wrong', 'bg', 4.5],
  ['chart-1', 'bg', 3], ['chart-2', 'bg', 3],
];

test('every theme defines all colours, with readable contrast', () => {
  const names = Object.keys(colorsOf('dark')).sort();
  for (const theme of Object.keys(THEMES)) {
    const colors = colorsOf(theme);
    assert.deepEqual(Object.keys(colors).sort(), names, theme);
    for (const [front, back, min] of PAIRS) {
      const ratio = contrast(colors[front], colors[back]);
      assert.ok(ratio >= min, `${theme}: ${front} on ${back} is ${ratio.toFixed(2)}`);
    }
  }
});

test('dark and light are free, and themes fall back to a free one', () => {
  for (const [id, { base }] of Object.entries(THEMES)) {
    assert.ok(isUnlocked(base, 1));
    assert.equal(sanitizeSettings({ theme: id }).theme, id);
  }
  assert.equal(isUnlocked('ocean', 2), false);
  assert.equal(isUnlocked('ocean', 3), true);
  assert.equal(sanitizeSettings({ theme: 'pink' }).theme, 'dark');
});
