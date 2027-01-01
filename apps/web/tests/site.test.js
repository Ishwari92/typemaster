import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { headFor } from '../src/site/head.js';
import {
  INDEXED_PATHS, LANDING_PATHS, NOT_FOUND, PAGES, breadcrumbs, normalizePath, pageAt,
} from '../src/site/pages.js';
import { DEFAULT_CONFIG, sanitizeConfig } from '../src/utils/storage.js';

const contentOf = (file) => readFileSync(new URL(`../src/content/${file}.jsx`, import.meta.url), 'utf8');
const SITE = 'https://typing.test';

test('titles and descriptions are unique and fit in search results', () => {
  const pages = INDEXED_PATHS.map((path) => PAGES[path]);
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length);
  assert.equal(new Set(pages.map((p) => p.description)).size, pages.length);
  for (const { title, description } of pages) {
    assert.ok(title.length <= 65, `too long: ${title}`);
    assert.ok(description.length >= 70 && description.length <= 160, `${description.length}: ${description}`);
  }
});

test('every content file belongs to a page, and every link leads to one', () => {
  const files = ['landing', 'articles', 'game', 'lessons', 'daily', 'pages'].flatMap((dir) =>
    readdirSync(new URL(`../src/content/${dir}/`, import.meta.url)).map((name) => `${dir}/${name.replace('.jsx', '')}`),
  );
  const used = Object.values(PAGES).map((p) => p.file).filter(Boolean);
  assert.deepEqual(files.sort(), used.sort());

  for (const page of Object.values(PAGES)) {
    for (const path of page.related ?? []) assert.ok(PAGES[path]?.summary, `no page to relate to at ${path}`);
    if (!page.file) continue;
    for (const [, href] of contentOf(page.file).matchAll(/href="([^"]+)"/g)) {
      assert.ok(href.startsWith('https://') || href in PAGES, `${page.file} links to ${href}`);
    }
  }
});

test('the tests on landing pages can really be chosen', () => {
  for (const path of LANDING_PATHS.filter((p) => PAGES[p].config)) {
    const { config, presets = [] } = PAGES[path];
    for (const part of [config, ...presets.map((p) => p.config)]) {
      const full = { ...DEFAULT_CONFIG, ...part };
      assert.deepEqual(sanitizeConfig(full), full, path);
    }
    if (presets.length > 0) assert.deepEqual(presets[0].config, config, 'the first exercise is the one shown');
  }
});

test('public pages get a canonical address and structured data', () => {
  for (const path of INDEXED_PATHS) {
    const head = headFor(path, SITE);
    assert.equal(head.canonical, SITE + path);
    assert.match(head.robots, /^index/);
    assert.ok(head.jsonLd['@graph'].length > 0);
  }
  const types = headFor('/learn/what-is-a-good-wpm-score', SITE).jsonLd['@graph'].map((item) => item['@type']);
  assert.deepEqual(types, ['Article', 'BreadcrumbList']);
});

test('personal and missing pages stay out of search', () => {
  for (const path of ['/test', '/statistics', '/level', '/leaderboard', '/nothing-here']) {
    const head = headFor(path, SITE);
    assert.match(head.robots, /^noindex/);
    assert.equal(head.jsonLd, null);
  }
  assert.equal(headFor('/nothing-here', SITE).canonical, null);
  assert.equal(pageAt('constructor'), NOT_FOUND);
});

test('paths and breadcrumbs', () => {
  assert.equal(normalizePath('/learn/'), '/learn');
  assert.equal(normalizePath('/'), '/');
  assert.deepEqual(
    breadcrumbs('/learn/what-is-a-good-wpm-score').map((step) => step.path),
    ['/', '/learn', '/learn/what-is-a-good-wpm-score'],
  );
});
