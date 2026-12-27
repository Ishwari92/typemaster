import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { buildResult, calculateAccuracy, calculateWpm } from '../utils/calculations.js';
import {
  countCorrect, createTest, moreWords, needsMoreWords, timeLimit, typingReducer,
} from '../utils/typingEngine.js';
import { useTimer } from './useTimer.js';

// WPM extrapolated from a fraction of a second is noise, so hold it at 0 briefly.
const LIVE_WPM_DELAY_MS = 1000;

export function useTypingTest(initialConfig) {
  const [state, dispatch] = useReducer(typingReducer, initialConfig, (config) => createTest(config));
  const { config, status, incorrect } = state;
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
      completedAt: Date.now(),
    });
  }, [status, state, config, correct, incorrect]);

  const typeChar = useCallback(
    (char) => dispatch({ type: 'char', char, now: performance.now() }),
    [],
  );
  const backspace = useCallback(() => dispatch({ type: 'backspace' }), []);
  const deleteWord = useCallback(() => dispatch({ type: 'deleteWord' }), []);
  const restart = useCallback(
    (nextConfig = config) => dispatch({ type: 'reset', test: createTest(nextConfig) }),
    [config],
  );

  return {
    id: state.id,
    config,
    words: state.words,
    typed: state.typed,
    status,
    result,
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
