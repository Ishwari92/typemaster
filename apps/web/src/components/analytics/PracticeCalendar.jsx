import { useState } from 'react';
import { practiceCalendar, practiceStreaks } from '@typemaster/engine';
import { formatPeriod, formatPracticeTime } from '../../utils/format.js';

const WEEKS = 26;
/** Fewest tests in a day for each shade, lightest first. */
const LEVELS = [1, 3, 6, 10];
const SHADES = [0, 1, 2, 3, 4];

const levelOf = (count) => LEVELS.filter((min) => count >= min).length;
const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
const describeDay = ({ start, count, timeMs }) =>
  `${formatPeriod(start, 'day', true)}: ${
    count === 0 ? 'no tests' : `${count} ${count === 1 ? 'test' : 'tests'}, ${formatPracticeTime(timeMs)}`
  }`;

export default function PracticeCalendar({ history, now }) {
  const [selected, setSelected] = useState(null);
  const calendar = practiceCalendar(history, WEEKS, now);
  const { current, longest, practicedToday } = practiceStreaks(history, now);
  // A month is labelled at the first week that starts in it.
  const months = calendar
    .filter((_, i) => i % 7 === 0)
    .map(({ start }) => formatPeriod(start, 'month'))
    .map((month, i, all) => (i > 0 && month !== all[i - 1] ? month : ''));
  const active = calendar.filter((d) => d.count > 0).length;

  return (
    <section>
      <h2 className="text-lg font-semibold">Practice calendar</h2>
      <p className="mt-1">
        Current streak: <strong className="font-semibold">{days(current)}</strong>. Longest: {days(longest)}.
        {current > 0 && !practicedToday && ' Practise today to keep it going.'}
      </p>
      <p className="text-sm text-muted">A day counts once you finish a test of 15 seconds or longer.</p>

      <div className="mt-5 grid max-w-2xl auto-cols-fr grid-flow-col gap-0.5 text-xs text-muted sm:gap-1" aria-hidden="true">
        {months.map((month, i) => <span key={i} className="h-5 w-0 whitespace-nowrap">{month}</span>)}
      </div>
      <div
        role="img"
        aria-label={`Practised on ${days(active)} in the last ${WEEKS} weeks. The daily view under Progress lists the figures.`}
        className="grid w-full max-w-2xl auto-cols-fr grid-flow-col grid-rows-7 gap-0.5 sm:gap-1"
        onPointerLeave={(event) => event.pointerType === 'mouse' && setSelected(null)}
      >
        {calendar.map((day) => (
          <span
            key={day.start}
            data-level={levelOf(day.count)}
            className={`calendar-day ${selected?.start === day.start ? 'outline-2 outline-text' : ''}`}
            onPointerEnter={() => setSelected(day)}
          />
        ))}
      </div>
      <div className="mt-3 flex max-w-2xl flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted">
        <p>{selected ? describeDay(selected) : `Practised on ${days(active)} in the last ${WEEKS} weeks`}</p>
        <p className="flex items-center gap-1" aria-hidden="true">
          <span className="mr-1">Fewer tests</span>
          {SHADES.map((level) => <span key={level} data-level={level} className="calendar-day w-3" />)}
          <span className="ml-1">More</span>
        </p>
      </div>
    </section>
  );
}
