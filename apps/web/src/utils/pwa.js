/*
 * Installing and updating the app. Kept outside React because the browser can
 * offer installation before the first render.
 */
let state = { updateReady: false, canInstall: false };
let installPrompt = null;
let waitingWorker = null;
const listeners = new Set();

function set(changes) {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
}

export const getPwaState = () => state;
export function subscribePwa(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function watch(registration) {
  const offer = (worker) => {
    // Without a controller this is the first visit, not an update.
    if (!worker || !navigator.serviceWorker.controller) return;
    waitingWorker = worker;
    set({ updateReady: true });
  };
  offer(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    worker?.addEventListener('statechange', () => worker.state === 'installed' && offer(worker));
  });
}

export function startPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // Settings has a button instead of the browser's banner
    installPrompt = event;
    set({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    set({ canInstall: false });
  });

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // After load, so saving the offline copy never slows the first visit.
  const register = () =>
    navigator.serviceWorker.register('/sw.js').then(watch, () => {
      // Blocked, as in some private windows. The app still works online.
    });
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}

export async function installApp() {
  const prompt = installPrompt;
  if (!prompt) return;
  installPrompt = null; // a prompt can only be used once
  set({ canInstall: false });
  await prompt.prompt();
}

export function applyUpdate() {
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  waitingWorker?.postMessage('activate');
}
