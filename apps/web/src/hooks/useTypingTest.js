import { useCallback, useEffect, useMemo, useReducer } from 'react';
import {
  analyzeTest, buildResult, calculateAccuracy, calculateConsistency, calculateWpm, countCorrect, createTest, moreWords, needsMoreWords, timeLimit, typingReducer,
} from '@typemaster/engine';
import { createTestFor } from '@typemaster/content';
import { useTimer } from './useTimer.js';

// WPM extrapolated from a fraction of a second is noise, so hold it at 0 briefly.
const LIVE_WPM_DELAY_MS = 1000;

/** `weakSpots` is what practice of weak keys is made from; null until known. */
export function useTypingTest(initialConfig, initialText, weakSpots) {
  const [state, dispatch] = useReducer(typingReducer, null, () =>
    createTestFor(initialConfig, { customText: initialText, weakSpots }),
  );
  const { config, status, incorrect, source } = state;
  const limitMs = timeLimit(config);

  const elapsedMs = useTimer({
    startedAt: state.startedAt,
    finishedAt: state.finishedAt,
    limitMs,
    onExpire: () => dispatch({ type: 'expire' }),
  });

  useEffect(() => {
    if (needsMoreWords(state)) dispatch({ type: 'extend', words: moreWords(state) });
  }, [state]);

  const correct = useMemo(() => countCorrect(state), [state]);
  const total = correct + incorrect;

  const details = useMemo(() => (status === 'finished' ? analyzeTest(state) : null), [status, state]);

  const result = useMemo(() => {
    if (!details) return null;
    const totals = buildResult({
      id: state.id,
      config,
      correct,
      incorrect,
      elapsedMs: state.finishedAt - state.startedAt,
    });
    return { ...totals, consistency: calculateConsistency(details.samples) };
  }, [details, state, config, correct, incorrect]);

  const typeChar = useCallback(
    (char) => dispatch({ type: 'char', char, now: performance.now() }),
    [],
  );
  const backspace = useCallback(() => dispatch({ type: 'backspace', now: performance.now() }), []);
  const deleteWord = useCallback(() => dispatch({ type: 'deleteWord', now: performance.now() }), []);
  const restart = useCallback(
    (nextConfig = config, customText = source?.text) =>
      dispatch({
        type: 'reset',
        test: createTestFor(nextConfig, { customText, previousId: source?.id, weakSpots }),
      }),
    [config, source, weakSpots],
  );

  /** The same words once more, for practice. */
  const repeat = useCallback(
    () => dispatch({ type: 'reset', test: createTest(config, state.words, { separators: state.separators, source, wordOptions: state.wordOptions }) }),
    [config, source, state.words, state.separators, state.wordOptions],
  );

  return {
    id: state.id,
    config,
    source,
    words: state.words,
    separators: state.separators,
    typed: state.typed,
    log: state.log,
    status,
    result,
    details,
    live: {
      elapsedMs,
      remainingMs: limitMs === null ? null : limitMs - elapsedMs,
      wpm: elapsedMs < LIVE_WPM_DELAY_MS ? 0 : calculateWpm(correct, elapsedMs),
      accuracy: calculateAccuracy(correct, total),
      total,
      incorrect,
    },
    typeChar,
    backspace,
    deleteWord,
    restart,
    repeat,
  };
}
