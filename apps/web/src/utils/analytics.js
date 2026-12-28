import { useSyncExternalStore } from 'react';

/*
 * Google Analytics 4. Nothing is loaded from Google, and no cookie is set, until
 * the visitor agrees. Without a measurement ID there is no analytics at all, and
 * nobody is asked.
 *
 * Google's tag counts page views itself, including moves between our pages, so
 * no page view is sent from here: that would count them twice.
 *
 * Never pass typed text, custom text or anything that identifies a person.
 */
const STORAGE_KEY = 'typemaster:analytics';
const listeners = new Set();
const sent = new Set();
let measurementId = null;
let choice = null; // 'granted', 'denied', or null when not asked yet
let loaded = false;

const isRealId = (id) => /^G-[A-Z0-9]{4,}$/.test(id ?? '') && !/^G-X+$/.test(id);

function readChoice() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'granted' || saved === 'denied') return saved;
  } catch {
    // Storage is blocked: ask again next time.
  }
  // Global Privacy Control is a standing "no", so there is no need to ask.
  return navigator.globalPrivacyControl ? 'denied' : null;
}

function gtag() {
  // Google's tag reads the arguments object itself; an array would be ignored.
  window.dataLayer.push(arguments);
}

function load() {
  window[`ga-disable-${measurementId}`] = false;
  if (loaded) {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', measurementId, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(script);
}

function unload() {
  window[`ga-disable-${measurementId}`] = true;
  if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
  // Google sets its cookies on the widest domain it can, so try each.
  const parts = window.location.hostname.split('.');
  const domains = parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`);
  for (const cookie of document.cookie.split('; ')) {
    const [name] = cookie.split('=');
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ['', ...domains]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

export function startAnalytics(id) {
  if (!isRealId(id)) return;
  measurementId = id;
  choice = readChoice();
  if (choice === 'granted') load();
}

export function setAnalyticsConsent(granted) {
  if (!measurementId) return;
  choice = granted ? 'granted' : 'denied';
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Kept for this visit only.
  }
  if (granted) load();
  else unload();
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
/** 'off' without a measurement ID, else 'unasked', 'granted' or 'denied'. */
export const analyticsState = () => (measurementId ? (choice ?? 'unasked') : 'off');
export const useAnalyticsConsent = () => useSyncExternalStore(subscribe, analyticsState, () => 'off');

function track(name, params = {}) {
  if (choice === 'granted') gtag('event', name, params);
}

/** For events that belong to one test, which must not be counted again on a re-render. */
function trackOnce(id, name, params) {
  const key = `${name}:${id}`;
  if (choice !== 'granted' || sent.has(key)) return;
  sent.add(key);
  track(name, params);
}

const describeTest = ({ mode, amount, language, codeLanguage, difficulty }) => ({
  test_mode: mode,
  ...((mode === 'time' || mode === 'words') && { test_amount: amount, difficulty }),
  ...(mode !== 'custom' && { test_language: mode === 'code' ? codeLanguage : language }),
});

export const trackTestStarted = (id, config) => trackOnce(id, 'typing_test_started', describeTest(config));

export const trackTestCompleted = (result) =>
  trackOnce(result.id, 'typing_test_completed', {
    ...describeTest(result.config),
    wpm: Math.round(result.wpm),
    accuracy: Number(result.accuracy.toFixed(1)),
    duration_seconds: Math.round(result.durationMs / 1000),
  });

/** `from` is 'running' or 'results'. Swapping the words before typing isn't a restart. */
export const trackTestRestarted = (id, config, from) =>
  trackOnce(id, 'typing_test_restarted', { ...describeTest(config), restarted_from: from });

/** Reports what the visitor changed about the test: its mode, its duration, or both. */
export function trackConfigChange(previous, next) {
  if (next.mode !== previous.mode) track('typing_mode_selected', { test_mode: next.mode });
  if (next.mode === 'time' && (previous.mode !== 'time' || next.amount !== previous.amount)) {
    track('typing_duration_selected', { duration_seconds: next.amount });
  }
}

export const trackResultShared = (method) => track('typing_result_shared', { method });
export const trackThemeChanged = (theme) => track('theme_changed', { theme });
