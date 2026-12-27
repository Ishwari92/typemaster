import HistoryTable from '../components/HistoryTable.jsx';
import { isBetter } from '../utils/calculations.js';

/** Placeholder: online rankings need a backend, so only local results are shown. */
export default function Leaderboard({ history }) {
  const top = [...history].sort((a, b) => (isBetter(a, b) ? -1 : isBetter(b, a) ? 1 : 0)).slice(0, 10);
  return (
    <section className="animate-rise">
      <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
      <p className="mt-3 max-w-prose text-muted">
        Online rankings aren't available yet.{' '}
        {top.length > 0
          ? 'For now, here are your fastest tests on this device.'
          : 'Once you finish a test, your fastest results on this device will be listed here.'}
      </p>
      {top.length > 0 && (
        <div className="mt-8">
          <HistoryTable results={top} caption="Your fastest typing tests" />
        </div>
      )}
    </section>
  );
}
