import { useCallback, useEffect, useMemo, useReducer } from 'react';
import {
  analyzeTest, buildResult, calculateAccuracy, calculateWpm, countCorrect, moreWords, needsMoreWords, timeLimit, typingReducer,
} from '@typemaster/engine';
import { createTestFor } from '@typemaster/content';
import { useTimer } from './useTimer.js';

// WPM extrapolated from a fraction of a second is noise, so hold it at 0 briefly.
const LIVE_WPM_DELAY_MS = 1000;

export function useTypingTest(initialConfig, initialText) {
  const [state, dispatch] = useReducer(typingReducer, null, () =>
    createTestFor(initialConfig, { customText: initialText }),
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

  const result = useMemo(() => {
    if (status !== 'finished') return null;
    return buildResult({
      id: state.id,
      config,
      correct,
      incorrect,
      elapsedMs: state.finishedAt - state.startedAt,
    });
  }, [status, state, config, correct, incorrect]);

  const details = useMemo(() => (status === 'finished' ? analyzeTest(state) : null), [status, state]);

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
        test: createTestFor(nextConfig, { customText, previousId: source?.id }),
      }),
    [config, source],
  );

  return {
    id: state.id,
    config,
    source,
    words: state.words,
    separators: state.separators,
    typed: state.typed,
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
  };
}
