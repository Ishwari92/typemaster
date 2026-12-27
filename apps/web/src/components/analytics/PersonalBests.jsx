import { useState } from 'react';
import { personalBests } from '@typemaster/engine';
import Button from '../Button.jsx';
import { describeConfig, formatAccuracy, formatPeriod } from '../../utils/format.js';

const VISIBLE = 5;

export default function PersonalBests({ history }) {
  const [showAll, setShowAll] = useState(false);
  const bests = personalBests(history);
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">Personal bests</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Your best result for each kind of test, most practised first</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">Test</th>
              <th scope="col" className="py-2 pr-4 font-medium">Best WPM</th>
              <th scope="col" className="py-2 pr-4 font-medium">Accuracy</th>
              <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">Tests</th>
              <th scope="col" className="hidden py-2 font-medium sm:table-cell">Set on</th>
            </tr>
          </thead>
          <tbody>
            {(showAll ? bests : bests.slice(0, VISIBLE)).map(({ kind, count, best }) => (
              <tr key={kind} className="border-t border-line">
                <th scope="row" className="py-3 pr-4 font-normal">{describeConfig(best.config)}</th>
                <td className="py-3 pr-4 font-mono font-semibold tabular-nums">{Math.round(best.wpm)}</td>
                <td className="py-3 pr-4 font-mono tabular-nums">{formatAccuracy(best.accuracy)}</td>
                <td className="hidden py-3 pr-4 font-mono tabular-nums sm:table-cell">{count}</td>
                <td className="hidden py-3 text-muted sm:table-cell">{formatPeriod(best.completedAt, 'day', true)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {bests.length > VISIBLE && (
        <Button className="mt-4" onClick={() => setShowAll((value) => !value)}>
          {showAll ? 'Show fewer' : `Show all ${bests.length}`}
        </Button>
      )}
    </section>
  );
}
