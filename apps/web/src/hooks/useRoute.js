import { useSyncExternalStore } from 'react';

const ROUTES = ['home', 'test', 'leaderboard', 'statistics', 'level'];

const subscribe = (callback) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};

const getRoute = () => {
  const name = window.location.hash.replace(/^#\/?/, '');
  return ROUTES.includes(name) ? name : 'home';
};

export const navigate = (route) => {
  window.location.hash = `/${route}`;
};

export const useRoute = () => useSyncExternalStore(subscribe, getRoute);
