import { formatAccuracy } from '../utils/format.js';

function Stat({ label, value, highlight = false, className }) {
  return (
    <div className={className}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`font-mono text-2xl font-medium tabular-nums ${highlight ? 'text-accent' : ''}`}>
        {value}
      </dd>
    </div>
  );
}

export default function TypingStats({ live, showWpm, showAccuracy }) {
  const timed = live.remainingMs !== null;
  const seconds = timed ? Math.ceil(live.remainingMs / 1000) : Math.floor(live.elapsedMs / 1000);
  return (
    <dl className="grid grid-cols-3 gap-x-6 gap-y-3 sm:flex sm:gap-x-12">
      <Stat label={timed ? 'Time left' : 'Time'} value={`${seconds}s`} highlight />
      {showWpm && <Stat label="WPM" value={Math.round(live.wpm)} />}
      {showAccuracy && (
        <Stat
          label="Accuracy"
          value={live.total === 0 ? '–' : formatAccuracy(live.accuracy)}
          className="sm:min-w-20"
        />
      )}
      <Stat label="Characters" value={live.total} />
      <Stat label="Mistakes" value={live.incorrect} />
    </dl>
  );
}
