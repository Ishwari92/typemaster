import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { describeConfig, formatAccuracy } from '../utils/calculations.js';

const MAX_POINTS = 50;
const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 };

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-raised px-3 py-2 text-sm">
      <p className="font-semibold">{Math.round(point.wpm)} WPM</p>
      <p className="text-muted">{formatAccuracy(point.accuracy)} accuracy</p>
      <p className="text-muted">{describeConfig(point.config)}</p>
    </div>
  );
}

/** WPM of the latest tests, oldest to newest. */
export default function WpmChart({ history }) {
  const offset = Math.max(0, history.length - MAX_POINTS);
  const data = history.slice(offset).map((result, i) => ({ ...result, test: offset + i + 1 }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 20, left: -16 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey="test"
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
          label={{ value: 'Test number', position: 'insideBottom', offset: -12, fill: 'var(--muted)', fontSize: 12 }}
        />
        <YAxis domain={[0, 'auto']} allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--muted)' }} isAnimationActive={false} />
        <Line
          dataKey="wpm"
          type="linear"
          stroke="var(--accent)"
          strokeWidth={2}
          dot={data.length <= 20 ? { r: 4, fill: 'var(--accent)', stroke: 'var(--bg)', strokeWidth: 2 } : false}
          activeDot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--bg)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
