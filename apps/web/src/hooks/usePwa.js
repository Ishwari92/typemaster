import { useSyncExternalStore } from 'react';
import { getPwaState, subscribePwa } from '../utils/pwa.js';

export const usePwa = () => useSyncExternalStore(subscribePwa, getPwaState, getPwaState);
