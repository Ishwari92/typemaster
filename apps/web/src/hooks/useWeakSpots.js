import { useMemo } from 'react';
import { findWeakSpots } from '@typemaster/engine';
import { useDetails } from './useDetails.js';

const MAX_TESTS = 100;
const NONE = [];

/** Weak keys and words in the latest tests, or null until they have loaded. */
export function useWeakSpots(history) {
  const recent = useMemo(() => (history ? history.slice(-MAX_TESTS) : NONE), [history]);
  const details = useDetails(recent);
  return useMemo(
    () => (history && details ? { ...findWeakSpots(details), tests: recent.length, analyzed: details.length } : null),
    [history, details, recent],
  );
}
