import { createElement, useSyncExternalStore } from 'react';
import { updateHead } from './head.js';
import { PAGES, normalizePath, pageAt } from './pages.js';

const FILES = import.meta.glob('../content/*/*.jsx');
const contents = new Map();
const listeners = new Set();
let current = '/';

/** Fetches a page's text, so that it can be shown in one go. */
export async function loadPage(path) {
  const { file } = pageAt(path);
  if (!file || contents.has(file)) return;
  const { default: Content } = await FILES[`../content/${file}.jsx`]();
  contents.set(file, createElement(Content));
}

/** The loaded text of a page, ready to show. */
export const contentOf = (path) => contents.get(pageAt(path).file) ?? null;

export function setPath(path) {
  current = path;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getPath = () => current;
export const usePath = () => useSyncExternalStore(subscribe, getPath, getPath);

let latest = 0;
/** Runs `commit` once the page can be shown, unless another page was asked for since. */
async function show(path, commit) {
  const request = ++latest;
  try {
    await loadPage(path);
  } catch {
    window.location.assign(path); // offline, or the site was updated: let the browser try
    return;
  }
  if (request !== latest) return;
  // The static page is in place until now, so its content must not animate in.
  delete document.getElementById('root').dataset.static;
  updateHead(path); // before the address changes, so analytics records the right title
  commit?.();
  setPath(path);
}

export function navigate(path) {
  if (path === current) {
    window.scrollTo(0, 0);
    return;
  }
  show(path, () => {
    window.history.pushState(null, '', path);
    window.scrollTo(0, 0);
  });
}

/** Turns ordinary links to our pages into moves without a reload. */
function handleClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href]');
  if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return;
  const path = normalizePath(link.pathname);
  if (link.hash || link.search || !(path in PAGES)) return;
  event.preventDefault();
  navigate(path);
}

/** Pages used to live behind a hash, as in "/#/statistics". */
function redirectOldAddress() {
  const [, name] = window.location.hash.match(/^#\/(\w*)$/) ?? [];
  if (name === undefined) return;
  const path = name === 'home' ? '/' : `/${name}`;
  window.history.replaceState(null, '', path in PAGES ? path : '/');
}

export async function startRouter() {
  redirectOldAddress();
  current = normalizePath(window.location.pathname);
  document.addEventListener('click', handleClick);
  window.addEventListener('popstate', () => {
    const path = normalizePath(window.location.pathname);
    if (path !== current) show(path);
  });
  updateTitleIfNeeded();
  await loadPage(current).catch(() => {}); // the rest of the page still works
}

/** The development server sends the same HTML for every page. */
function updateTitleIfNeeded() {
  const { title } = pageAt(current);
  if (document.title !== title) updateHead(current);
}
