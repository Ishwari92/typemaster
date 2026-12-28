import assert from 'node:assert/strict';
import test from 'node:test';

const saved = new Map();
let cookies = new Map([['_ga', '1'], ['_ga_TEST1234', '2'], ['other', '3']]);
const scripts = [];
globalThis.localStorage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) };
globalThis.window = { location: { hostname: 'typing.test' } };
globalThis.document = {
  createElement: () => ({}),
  head: { append: (script) => scripts.push(script.src) },
  get cookie() {
    return [...cookies].map(([k, v]) => `${k}=${v}`).join('; ');
  },
  set cookie(text) {
    if (text.includes('max-age=0')) cookies.delete(text.split('=')[0]);
  },
};
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });

const fresh = (() => {
  let n = 0;
  return () => import(`../src/utils/analytics.js?${(n += 1)}`);
})();
const events = () => (window.dataLayer ?? []).map((args) => [...args]).filter(([type]) => type === 'event');
const reset = () => {
  saved.clear();
  scripts.length = 0;
  delete window.dataLayer;
  navigator.globalPrivacyControl = undefined;
};

const config = { mode: 'time', amount: 60, language: 'en', difficulty: 'medium' };
const result = { id: 'a', config, wpm: 61.6, accuracy: 97.345, durationMs: 60000 };

test('without a real measurement ID there is nothing to ask or send', async () => {
  for (const id of [undefined, '', 'G-XXXXXXXXXX', 'UA-123']) {
    reset();
    const analytics = await fresh();
    analytics.startAnalytics(id);
    analytics.setAnalyticsConsent(true);
    analytics.trackTestStarted('a', config);
    assert.equal(analytics.analyticsState(), 'off');
    assert.equal(scripts.length, 0);
  }
});

test('nothing loads or is recorded before the visitor agrees', async () => {
  reset();
  const analytics = await fresh();
  analytics.startAnalytics('G-TEST1234');
  analytics.trackTestStarted('a', config);
  assert.equal(analytics.analyticsState(), 'unasked');
  assert.equal(scripts.length, 0);
  assert.equal(window.dataLayer, undefined);

  analytics.setAnalyticsConsent(true);
  assert.equal(scripts.length, 1);
  assert.deepEqual(events(), [], 'earlier actions are not sent afterwards');
});

test('a finished test is reported once, with numbers only', async () => {
  reset();
  const analytics = await fresh();
  analytics.startAnalytics('G-TEST1234');
  analytics.setAnalyticsConsent(true);
  analytics.trackTestCompleted(result);
  analytics.trackTestCompleted(result);
  assert.deepEqual(events(), [[
    'event',
    'typing_test_completed',
    { test_mode: 'time', test_amount: 60, difficulty: 'medium', test_language: 'en', wpm: 62, accuracy: 97.3, duration_seconds: 60 },
  ]]);
});

test('mode and duration are reported only when they change', async () => {
  reset();
  const analytics = await fresh();
  analytics.startAnalytics('G-TEST1234');
  analytics.setAnalyticsConsent(true);
  analytics.trackConfigChange(config, { ...config, punctuation: true });
  analytics.trackConfigChange(config, { ...config, amount: 30 });
  analytics.trackConfigChange(config, { ...config, mode: 'quote' });
  assert.deepEqual(events().map(([, name, params]) => [name, params]), [
    ['typing_duration_selected', { duration_seconds: 30 }],
    ['typing_mode_selected', { test_mode: 'quote' }],
  ]);
});

test('declining later stops events and removes the cookies', async () => {
  reset();
  const analytics = await fresh();
  analytics.startAnalytics('G-TEST1234');
  analytics.setAnalyticsConsent(true);
  analytics.setAnalyticsConsent(false);
  analytics.trackThemeChanged('light');
  assert.deepEqual(events(), []);
  assert.equal(window['ga-disable-G-TEST1234'], true);
  assert.deepEqual([...cookies.keys()], ['other']);

  const nextVisit = await fresh();
  nextVisit.startAnalytics('G-TEST1234');
  assert.equal(nextVisit.analyticsState(), 'denied');
});

test('Global Privacy Control counts as a no', async () => {
  reset();
  navigator.globalPrivacyControl = true;
  const analytics = await fresh();
  analytics.startAnalytics('G-TEST1234');
  assert.equal(analytics.analyticsState(), 'denied');
});
