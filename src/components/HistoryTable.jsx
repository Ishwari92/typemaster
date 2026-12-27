import { describeConfig, formatAccuracy } from '../utils/calculations.js';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function HistoryTable({ results, caption }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-muted">
          <tr>
            <th scope="col" className="py-2 pr-4 font-medium">WPM</th>
            <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">Raw</th>
            <th scope="col" className="py-2 pr-4 font-medium">Accuracy</th>
            <th scope="col" className="py-2 pr-4 font-medium">Test</th>
            <th scope="col" className="py-2 font-medium">Date</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="py-3 pr-4 font-mono font-semibold tabular-nums">{Math.round(r.wpm)}</td>
              <td className="hidden py-3 pr-4 font-mono tabular-nums sm:table-cell">{Math.round(r.rawWpm)}</td>
              <td className="py-3 pr-4 font-mono tabular-nums">{formatAccuracy(r.accuracy)}</td>
              <td className="py-3 pr-4">{describeConfig(r.config)}</td>
              <td className="py-3 text-muted">{dateFormat.format(r.completedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
