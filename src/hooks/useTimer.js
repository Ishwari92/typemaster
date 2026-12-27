import { useEffect, useEffectEvent, useState } from 'react';

const TICK_MS = 100;

/**
 * Elapsed time derived from timestamps, so slow or throttled ticks never cause
 * drift. A dedicated timeout ends timed tests on the limit, not on a tick.
 */
export function useTimer({ startedAt, finishedAt, limitMs, onExpire }) {
  const [now, setNow] = useState(0);
  const running = startedAt !== null && finishedAt === null;
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (!running) return undefined;
    const tick = setInterval(() => setNow(performance.now()), TICK_MS);
    const timeout =
      limitMs === null
        ? null
        : setTimeout(() => expire(), Math.max(0, startedAt + limitMs - performance.now()));
    return () => {
      clearInterval(tick);
      clearTimeout(timeout);
    };
  }, [running, startedAt, limitMs]);

  if (startedAt === null) return 0;
  const elapsed = Math.max(0, (finishedAt ?? now) - startedAt);
  return limitMs === null ? elapsed : Math.min(elapsed, limitMs);
}
