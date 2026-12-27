import { useCallback, useEffect, useState } from 'react';
import * as store from '../utils/historyStore.js';

/** Union by id. What is on screen stays, even if saving it failed. */
function merge(stored, shown) {
  const ids = new Set(stored.map((r) => r.id));
  return [...stored, ...(shown ?? []).filter((r) => !ids.has(r.id))].sort(
    (a, b) => a.completedAt - b.completedAt,
  );
}

/** `history` is null until it has loaded, which normally takes a few milliseconds. */
export function useHistory() {
  const [history, setHistory] = useState(null);

  useEffect(() => {
    store.loadHistory().then((stored) => setHistory((shown) => merge(stored, shown)));
  }, []);

  const addResult = useCallback((result, details) => {
    setHistory((shown) => merge([result], shown));
    store.addResult(result, details).then((stored) => setHistory((shown) => merge(stored, shown)));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    store.clearHistory();
  }, []);

  return { history, addResult, clearHistory };
}
