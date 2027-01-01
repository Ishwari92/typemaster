import { useState } from 'react';
import { Check, Flame, Trophy } from 'lucide-react';
import { dailyChallenge } from '@typemaster/content';
import { dailyStreak, dayNumber, weekdayOf } from '@typemaster/engine';
import { loadDaily, saveDaily } from '../../utils/dailyStorage.js';
import DailyResult from './DailyResult.jsx';
import DailyRun from './DailyRun.jsx';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = 7;

/** The highest score of the days before `day`, or of all days. */
const highest = (results, day = Infinity) =>
  Math.max(0, ...Object.entries(results).filter(([d]) => Number(d) !== day).map(([, { wpm }]) => wpm));

function HighestScore({ wpm }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border-2 border-accent px-5 py-3">
      <Trophy size={28} className="text-accent" aria-hidden="true" />
      <dl>
        <dt className="text-sm text-muted">Your highest score</dt>
        <dd className="font-mono text-3xl leading-tight font-bold text-accent tabular-nums">
          {wpm > 0 ? `${Math.round(wpm)} WPM` : 'None yet'}
        </dd>
      </dl>
    </div>
  );
}

function Streak({ streak, results, today }) {
  const days = Array.from({ length: WEEK }, (_, i) => today - WEEK + 1 + i);
  return (
    <div>
      <p className="flex items-center gap-2 font-medium">
        <Flame size={18} className={streak.current > 0 ? 'text-accent' : 'text-muted'} aria-hidden="true" />
        {streak.current > 0 ? `${streak.current}-day streak` : 'No streak yet'}
        {streak.best > streak.current && <span className="font-normal text-muted">Longest: {streak.best}</span>}
      </p>
      <ol className="mt-2 flex gap-1.5">
        {days.map((day) => {
          const name = WEEKDAYS[(weekdayOf(today) - (today - day) + WEEK) % WEEK];
          const played = day in results;
          return (
            <li
              key={day}
              className={`grid size-8 place-items-center rounded-md border text-xs ${played ? 'border-accent bg-accent text-on-accent' : 'border-line text-muted'}`}
            >
              <span className="sr-only">{name}: {played ? 'played' : 'not played'}</span>
              <span aria-hidden="true">{played ? <Check size={16} /> : name[0]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function DailyChallenge({ settings, onComplete }) {
  const [day, setDay] = useState(() => dayNumber(new Date()));
  const [results, setResults] = useState(loadDaily);
  const [run, setRun] = useState(0); // counts the practice runs started
  const [playing, setPlaying] = useState(() => !(day in results));
  const [practice, setPractice] = useState(null);
  const [justFinished, setJustFinished] = useState(false);

  const challenge = dailyChallenge(day);
  const today = results[day];
  const streak = dailyStreak(Object.keys(results).map(Number), day);

  const finish = ({ result, details, grid }) => {
    if (today) {
      setPractice(result);
    } else {
      setResults(saveDaily(day, { ...result, grid }));
      onComplete({ ...result, completedAt: Date.now() }, details);
    }
    setJustFinished(true);
    setPlaying(false);
  };

  const playAgain = () => {
    setRun(run + 1);
    setPractice(null);
    setPlaying(true);
  };

  const startNextDay = () => {
    const next = dayNumber(new Date());
    setDay(next);
    setRun(run + 1);
    setPractice(null);
    setPlaying(!(next in results));
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
        <HighestScore wpm={highest(results)} />
        <Streak streak={streak} results={results} today={day} />
      </div>
      {/* The day is only known in the browser, so pages written at build time leave it out. */}
      <p className="mt-8 mb-6 min-h-7 text-lg font-semibold">
        {!import.meta.env.SSR && `#${day}: ${challenge.theme}`}
        {playing && today && <span className="ml-3 text-base font-normal text-muted">Practice, doesn't count</span>}
      </p>
      {playing ? (
        <DailyRun key={`${day}-${run}`} text={challenge.text} settings={settings} autoFocus onFinish={finish} />
      ) : (
        <DailyResult
          key={day}
          challenge={challenge}
          result={today}
          isBest={today.wpm > highest(results, day) && Object.keys(results).length > 1}
          streak={streak.current}
          practice={practice}
          focusHeading={justFinished}
          onPlayAgain={playAgain}
          onNextDay={startNextDay}
        />
      )}
    </>
  );
}
