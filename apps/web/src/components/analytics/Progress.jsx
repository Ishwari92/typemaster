import { lazy, Suspense, useState } from 'react';
import { summarizePeriods } from '@typemaster/engine';
import ChartBoundary from '../ChartBoundary.jsx';
import Option from '../Option.jsx';
import PeriodTable from './PeriodTable.jsx';
import { describeConfig, formatAccuracy, formatPeriod } from '../../utils/format.js';

// Recharts is the heaviest dependency, so it stays out of the typing bundle.
const TrendChart = lazy(() => import('./TrendChart.jsx'));

const MAX_TESTS = 50;
const VIEWS = {
  test: { label: 'Each test', range: `Latest ${MAX_TESTS} tests` },
  day: { label: 'Daily', limit: 30, range: 'Daily averages, last 30 days' },
  week: { label: 'Weekly', limit: 26, range: 'Weekly averages, last 26 weeks' },
  month: { label: 'Monthly', limit: 12, range: 'Monthly averages, last 12 months' },
};

const wpm = (value) => Math.round(value);
const SPEED = [
  { key: 'wpm', name: 'net WPM', color: 'var(--chart-1)', format: wpm },
  { key: 'rawWpm', name: 'raw WPM', color: 'var(--chart-2)', format: wpm },
];
const ACCURACY = [{ key: 'accuracy', name: 'accuracy', color: 'var(--chart-1)', format: formatAccuracy }];
const CONSISTENCY = [{ key: 'consistency', name: 'consistency', color: 'var(--chart-1)', format: formatAccuracy }];

/** Percentages use the range they occupy, or small changes would be invisible. */
const PERCENT_AXIS = {
  domain: [(min) => Math.max(0, Math.floor((min - 1) / 10) * 10), 100],
  tickCount: 6,
};

function Chart({ title, note, legend, height = 'h-52', ...chart }) {
  const hasData = chart.data.some((point) => Number.isFinite(point[chart.lines[0].key]));
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-x-5">
        <h3 className="font-medium">{title}</h3>
        {legend &&
          chart.lines.map(({ key, name, color }) => (
            <span key={key} className="flex items-center gap-2 text-sm text-muted">
              <span className="h-0.5 w-4" style={{ background: color }} aria-hidden="true" />
              {name}
            </span>
          ))}
      </div>
      <p className="text-sm text-muted">{note}</p>
      <div className={`mt-3 ${height}`}>
        {hasData ? (
          <ChartBoundary>
            <Suspense fallback={null}>
              <TrendChart {...chart} />
            </Suspense>
          </ChartBoundary>
        ) : (
          <p className="text-sm text-muted">Nothing to show for this view yet.</p>
        )}
      </div>
    </div>
  );
}

export default function Progress({ history, now }) {
  const [view, setView] = useState('test');
  const { limit, range } = VIEWS[view];
  const byTest = view === 'test';

  const offset = Math.max(0, history.length - MAX_TESTS);
  const data = byTest
    ? history.slice(offset).map((result, i) => ({ ...result, test: offset + i + 1 }))
    : summarizePeriods(history, view, limit, now);

  const shared = {
    data,
    ...(byTest
      ? {
          xKey: 'test',
          xLabel: 'Test number',
          describe: (r) => ({ title: `Test ${r.test}`, note: describeConfig(r.config) }),
        }
      : {
          xKey: 'start',
          formatX: (start) => formatPeriod(start, view),
          describe: (p) => ({
            title: `${view === 'week' ? 'Week of ' : ''}${formatPeriod(p.start, view, true)}`,
            note: p.count === 0 ? 'No tests' : `${p.count} ${p.count === 1 ? 'test' : 'tests'}`,
          }),
        }),
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 className="text-lg font-semibold">Progress</h2>
        <div role="group" aria-label="Group results by" className="-ml-2 flex sm:-mr-2 sm:ml-0">
          {Object.entries(VIEWS).map(([key, { label }]) => (
            <Option key={key} active={view === key} onClick={() => setView(key)}>{label}</Option>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted">{range}</p>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="min-w-0 md:col-span-2">
          <Chart
            {...shared}
            title="Speed"
            note="The gap between raw and net is speed lost to mistakes."
            legend
            height="h-64"
            lines={SPEED}
            domain={[0, 'auto']}
          />
        </div>
        <Chart {...shared} title="Accuracy" note="Share of characters typed correctly." lines={ACCURACY} {...PERCENT_AXIS} />
        <Chart
          {...shared}
          title="Consistency"
          note="How steady your speed was. Needs a test of 5 seconds or more."
          lines={CONSISTENCY}
          {...PERCENT_AXIS}
        />
      </div>
      {!byTest && <PeriodTable key={view} periods={data} view={view} />}
    </section>
  );
}
