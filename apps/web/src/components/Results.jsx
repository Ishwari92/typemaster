import { useEffect, useRef, useState } from 'react';
import { ChartLine, RotateCcw, Share2, Target } from 'lucide-react';
import Button from './Button.jsx';
import Source from './Source.jsx';
import { navigate } from '../site/router.js';
import { trackResultShared } from '../utils/analytics.js';
import { describeConfig, formatAccuracy, formatDuration, keyName } from '../utils/format.js';
import { shareResult } from '../utils/share.js';

const SHARE_MESSAGES = {
  shared: 'Result shared.',
  copied: 'Result copied to your clipboard.',
  failed: 'Your browser blocked copying. Check its clipboard permission and try again.',
  cancelled: '',
};

const HEADINGS = { overall: 'New personal best', kind: 'New best for this test' };

function Headline({ label, value, accent = false }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd
        className={`font-mono text-6xl leading-tight font-semibold tracking-tight tabular-nums sm:text-8xl ${accent ? 'text-accent' : ''}`}
      >
        {value}
      </dd>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="animate-rise [animation-delay:120ms]">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-mono text-2xl font-medium tabular-nums">{value}</dd>
    </div>
  );
}

/** XP always, plus a new level and badges when the test brought any. */
function Gained({ gained }) {
  const { xp, capped, level, badges } = gained;
  return (
    <p className="mt-6 flex animate-rise flex-wrap gap-x-6 gap-y-1">
      <span>{capped ? `+${xp} XP, today's maximum reached` : `+${xp} XP`}</span>
      {level && <a href="/level" className="font-semibold text-accent hover:underline">You reached level {level}</a>}
      {badges.length > 0 && (
        <a href="/level" className="font-semibold text-accent hover:underline">
          New {badges.length === 1 ? 'badge' : 'badges'}: {badges.map((b) => b.name).join(', ')}
        </a>
      )}
    </p>
  );
}

/** How the practiced keys went, next to the accuracy that made them weak. */
function Practiced({ keys, chars }) {
  const typed = keys.filter(({ key }) => chars[key]);
  if (typed.length === 0) return null;
  return (
    <section className="mt-8 border-t border-line pt-6">
      <h2 className="font-medium">Keys you practiced</h2>
      <ul className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
        {typed.map(({ key, rate }) => {
          const [attempts, errors] = chars[key];
          return (
            <li key={key}>
              <span className="font-mono text-2xl font-medium">{keyName(key)}</span>{' '}
              <span className="font-mono text-2xl tabular-nums">{formatAccuracy(100 - (errors / attempts) * 100)}</span>
              <span className="block text-sm text-muted">{formatAccuracy(100 - rate)} before</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Results({ result, source, details, best, gained, weakKeys, onPractice, onRestart, heading: Heading = 'h1' }) {
  const headingRef = useRef(null);
  const [message, setMessage] = useState('');

  // Focus the heading, not a button: a key still in flight when time runs out
  // must not trigger anything. Tab then lands on Restart, so Tab + Enter works.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  const share = async () => {
    const outcome = await shareResult(result);
    setMessage(SHARE_MESSAGES[outcome]);
    if (outcome === 'shared' || outcome === 'copied') trackResultShared(outcome);
  };

  return (
    <section aria-labelledby="results-title" className="my-auto">
      <Heading id="results-title" ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
        {HEADINGS[best] ?? 'Test complete'}
        <span className="ml-3 font-normal text-muted">{describeConfig(result.config)}</span>
      </Heading>

      <dl className="mt-6 flex animate-rise flex-wrap gap-x-16 gap-y-4">
        <Headline label="WPM" value={Math.round(result.wpm)} accent />
        <Headline label="Accuracy" value={formatAccuracy(result.accuracy)} />
      </dl>

      {gained && <Gained gained={gained} />}

      <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3 lg:grid-cols-6">
        <Detail label="Raw WPM" value={Math.round(result.rawWpm)} />
        <Detail
          label="Consistency"
          value={result.consistency === null ? 'Too short' : formatAccuracy(result.consistency)}
        />
        <Detail label="Correct" value={result.correct} />
        <Detail label="Incorrect" value={result.incorrect} />
        <Detail label="Total characters" value={result.total} />
        <Detail label="Duration" value={formatDuration(result.durationMs)} />
      </dl>

      {source?.id === 'weak' && <Practiced keys={source.keys} chars={details.chars} />}
      <Source source={source} className="mt-8" />

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button variant="primary" icon={RotateCcw} onClick={onRestart}>Restart test</Button>
        {weakKeys && <Button icon={Target} onClick={onPractice}>Practice weak keys</Button>}
        <Button icon={Share2} onClick={share}>Share results</Button>
        <Button icon={ChartLine} onClick={() => navigate('/statistics')}>View statistics</Button>
      </div>
      <p role="status" className="mt-4 min-h-6 text-sm text-muted">{message}</p>
    </section>
  );
}
