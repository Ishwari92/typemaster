import { useEffect, useRef, useState } from 'react';
import { MessageCircle, RotateCcw, Share2 } from 'lucide-react';
import { dayNumber, msUntilNextDay } from '@typemaster/engine';
import { trackResultShared } from '../../utils/analytics.js';
import { formatAccuracy } from '../../utils/format.js';
import { SHARE_MESSAGES, shareText } from '../../utils/share.js';
import Button from '../Button.jsx';
import Source from '../Source.jsx';
import { dailyShareText } from './shareDaily.js';

const LEVELS = ['no mistakes', 'one mistake', 'two or more mistakes'];
const pad = (n) => String(n).padStart(2, '0');

function clock(ms) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
}

/** Time until the next text, then a button to get it. */
function NextDay({ day, onNextDay }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (dayNumber(now) !== day) {
    return <Button variant="primary" onClick={onNextDay}>Play the new challenge</Button>;
  }
  return (
    <p className="text-muted">
      Next challenge in <span className="font-mono text-text tabular-nums">{clock(msUntilNextDay(now))}</span>
    </p>
  );
}

/** The result of the day. `practice` is a later run that doesn't count. */
export default function DailyResult({ challenge, result, isBest, streak, practice, focusHeading, onPlayAgain, onNextDay }) {
  const [message, setMessage] = useState('');
  const headingRef = useRef(null);
  const text = dailyShareText({ ...result, day: challenge.day, streak, url: window.location.origin + window.location.pathname });

  // Focus the heading, not a button: a key still in flight must not press it.
  useEffect(() => {
    if (focusHeading) headingRef.current.focus({ preventScroll: true });
  }, [focusHeading]);

  const share = async () => {
    const outcome = await shareText(text, 'TypeMaster Daily Challenge');
    setMessage(SHARE_MESSAGES[outcome]);
    if (outcome === 'shared' || outcome === 'copied') trackResultShared(outcome);
  };

  return (
    <section aria-labelledby="daily-result">
      <h2 ref={headingRef} id="daily-result" tabIndex={-1} className="text-lg font-semibold outline-none">
        {isBest ? 'New highest score!' : "Today's result"}
      </h2>
      <dl className="mt-3 flex flex-wrap gap-x-12 gap-y-3">
        <div>
          <dt className="text-sm text-muted">WPM</dt>
          <dd className="font-mono text-6xl font-semibold text-accent tabular-nums">{Math.round(result.wpm)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Accuracy</dt>
          <dd className="font-mono text-6xl font-semibold tabular-nums">{formatAccuracy(result.accuracy)}</dd>
        </div>
      </dl>
      <ol aria-label="Mistakes through the text" className="mt-6 flex gap-1.5">
        {result.grid.map((level, i) => (
          <li key={i} className="daily-square" data-level={level} title={LEVELS[level]}>
            <span className="sr-only">{LEVELS[level]}</span>
            <span aria-hidden="true">{['', '1', '2+'][level]}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted">Each square is a part of the text, with the mistakes you made there.</p>
      <Source source={challenge} className="mt-4" />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button variant="primary" icon={Share2} onClick={share}>Share result</Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-4 font-medium transition hover:border-muted"
        >
          <MessageCircle size={18} aria-hidden="true" /> Share on WhatsApp
        </a>
        <Button icon={RotateCcw} onClick={onPlayAgain}>Practice it again</Button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm text-muted">{message}</p>
      {practice && (
        <p className="mb-4">
          Practice run: {Math.round(practice.wpm)} WPM, {formatAccuracy(practice.accuracy)} accuracy. Your first run is the one that counts.
        </p>
      )}
      <NextDay day={challenge.day} onNextDay={onNextDay} />
    </section>
  );
}
