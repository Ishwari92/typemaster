import { useState } from 'react';
import Button from '../Button.jsx';
import { formatAccuracy, formatPeriod, formatPracticeTime } from '../../utils/format.js';

const VISIBLE = 7;
const HEADINGS = { day: 'Day', week: 'Week of', month: 'Month' };

export default function PeriodTable({ periods, view }) {
  const [showAll, setShowAll] = useState(false);
  const rows = periods.filter((p) => p.count > 0).reverse();
  if (rows.length === 0) return null;
  const cell = 'py-3 pr-4 font-mono tabular-nums';
  return (
    <div className="mt-8">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Averages by {view}, newest first</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">{HEADINGS[view]}</th>
              <th scope="col" className="py-2 pr-4 font-medium">Tests</th>
              <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">Time</th>
              <th scope="col" className="py-2 pr-4 font-medium">WPM</th>
              <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">Raw</th>
              <th scope="col" className="py-2 pr-4 font-medium">Accuracy</th>
              <th scope="col" className="hidden py-2 font-medium sm:table-cell">Consistency</th>
            </tr>
          </thead>
          <tbody>
            {(showAll ? rows : rows.slice(0, VISIBLE)).map((p) => (
              <tr key={p.start} className="border-t border-line">
                <th scope="row" className="py-3 pr-4 font-normal whitespace-nowrap">{formatPeriod(p.start, view, true)}</th>
                <td className={cell}>{p.count}</td>
                <td className={`hidden sm:table-cell ${cell}`}>{formatPracticeTime(p.timeMs)}</td>
                <td className={`${cell} font-semibold`}>{Math.round(p.wpm)}</td>
                <td className={`hidden sm:table-cell ${cell}`}>{Math.round(p.rawWpm)}</td>
                <td className={cell}>{formatAccuracy(p.accuracy)}</td>
                <td className={`hidden sm:table-cell ${cell}`}>{p.consistency === null ? '–' : formatAccuracy(p.consistency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > VISIBLE && (
        <Button className="mt-4" onClick={() => setShowAll((value) => !value)}>
          {showAll ? 'Show fewer' : `Show all ${rows.length}`}
        </Button>
      )}
    </div>
  );
}
