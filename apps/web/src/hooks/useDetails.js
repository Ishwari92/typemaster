import { useEffect, useState } from 'react';
import { loadDetails } from '../utils/historyStore.js';

/** Keystroke analysis for the given results, or null until it has loaded. */
export function useDetails(results) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    let current = true;
    loadDetails(results.map((r) => r.id)).then((loaded) => {
      if (current) setDetails(loaded);
    });
    return () => {
      current = false;
    };
  }, [results]);

  return details;
}
