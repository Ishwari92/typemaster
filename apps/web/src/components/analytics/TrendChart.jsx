import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 };
const MAX_DOTS = 31;

function ChartTooltip({ active, payload, lines, describe }) {
  const point = active && payload?.[0]?.payload;
  if (!point) return null;
  const { title, note } = describe(point);
  return (
    <div className="rounded-md border border-line bg-raised px-3 py-2 text-sm">
      <p className="text-muted">{title}</p>
      {lines.filter(({ key }) => Number.isFinite(point[key])).map(({ key, name, color, format }) => (
        <p key={key} className="flex items-center gap-2">
          <span className="h-0.5 w-3" style={{ background: color }} aria-hidden="true" />
          <span className="font-semibold">{format(point[key])}</span> {name}
        </p>
      ))}
      {note && <p className="text-muted">{note}</p>}
    </div>
  );
}

/**
 * lines: [{ key, name, color, format }]
 * tickCount: how many labels the vertical axis has
 * describe: turns a data point into the tooltip's title and note
 */
export default function TrendChart({ data, xKey, formatX, xLabel, lines, domain, tickCount, describe }) {
  const dot = (color) => ({ r: 3, fill: color, stroke: 'var(--bg)', strokeWidth: 1 });
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: xLabel ? 20 : 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey={xKey}
          tickFormatter={formatX}
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
          label={xLabel && { value: xLabel, position: 'insideBottom', offset: -12, ...AXIS_TICK }}
        />
        <YAxis domain={domain} tickCount={tickCount} allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} />
        <Tooltip
          content={<ChartTooltip lines={lines} describe={describe} />}
          cursor={{ stroke: 'var(--muted)' }}
          isAnimationActive={false}
        />
        {/* Drawn last to first, so the first line ends up on top. */}
        {[...lines].reverse().map(({ key, color }) => (
          <Line
            key={key}
            dataKey={key}
            type="linear"
            stroke={color}
            strokeWidth={2}
            connectNulls
            dot={data.length <= MAX_DOTS ? dot(color) : false}
            activeDot={{ ...dot(color), r: 5, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
