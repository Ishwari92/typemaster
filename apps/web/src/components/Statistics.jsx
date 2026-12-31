import { useState } from 'react';
import { Keyboard, Trash2 } from 'lucide-react';
import Button from './Button.jsx';
import HistoryTable from './HistoryTable.jsx';
import PersonalBests from './analytics/PersonalBests.jsx';
import PracticeCalendar from './analytics/PracticeCalendar.jsx';
import Progress from './analytics/Progress.jsx';
import WeakSpots from './analytics/WeakSpots.jsx';
import { navigate } from '../site/router.js';
import { averageOf, summarize } from '@typemaster/engine';
import { describeConfig, formatAccuracy, formatPracticeTime } from '../utils/format.js';

const RECENT_COUNT = 10;

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-mono text-4xl font-semibold tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}

function ClearHistory({ onClear }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return <Button icon={Trash2} onClick={() => setConfirming(true)}>Clear history</Button>;
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p>Delete every saved result, along with your level, badges and unlocked themes? This can't be undone.</p>
      <Button onClick={onClear}>Delete results</Button>
      <Button autoFocus onClick={() => setConfirming(false)}>Keep them</Button>
    </div>
  );
}

export default function Statistics({ history, weakSpots, onPractice, onClear }) {
  const [showAll, setShowAll] = useState(false);
  const [now] = useState(Date.now);
  const { count, averageWpm, highestWpm, averageAccuracy, best } = summarize(history);

  if (count === 0) {
    return (
      <section className="my-auto max-w-md">
        <h1 className="text-3xl font-bold tracking-tight">No results yet</h1>
        <p className="mt-3 text-muted">
          Finish a typing test and your speed, accuracy and progress will show up here.
        </p>
        <Button variant="primary" icon={Keyboard} className="mt-6" onClick={() => navigate('/test')}>
          Start typing test
        </Button>
      </section>
    );
  }

  const consistency = averageOf(history, 'consistency');
  const practiceMs = history.reduce((sum, r) => sum + r.durationMs, 0);
  const newestFirst = [...history].reverse();
  const visible = showAll ? newestFirst : newestFirst.slice(0, RECENT_COUNT);

  return (
    <div className="flex animate-rise flex-col gap-14">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Statistics</h1>
        <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
          <Stat label="Tests completed" value={count} />
          <Stat label="Average WPM" value={Math.round(averageWpm)} />
          <Stat label="Highest WPM" value={Math.round(highestWpm)} />
          <Stat label="Average accuracy" value={formatAccuracy(averageAccuracy)} />
          <Stat label="Average consistency" value={consistency === null ? '–' : formatAccuracy(consistency)} />
          <Stat label="Time practised" value={formatPracticeTime(practiceMs)} />
        </dl>
        <p className="mt-6 text-muted">
          Best performance:{' '}
          <span className="text-text">
            {Math.round(best.wpm)} WPM at {formatAccuracy(best.accuracy)} accuracy
          </span>{' '}
          ({describeConfig(best.config)}, {new Date(best.completedAt).toLocaleDateString()})
        </p>
      </section>

      <Progress history={history} now={now} />
      <WeakSpots weak={weakSpots} onPractice={onPractice} />
      <PracticeCalendar history={history} now={now} />
      <PersonalBests history={history} />

      <section>
        <h2 className="mb-2 text-lg font-semibold">Recent tests</h2>
        <HistoryTable results={visible} caption="Recent typing tests, newest first" />
        <div className="mt-6 flex flex-wrap gap-3">
          {count > RECENT_COUNT && (
            <Button onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Show recent only' : `Show all ${count}`}
            </Button>
          )}
          <ClearHistory onClear={onClear} />
        </div>
      </section>
    </div>
  );
}
