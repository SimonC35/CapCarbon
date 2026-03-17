import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { CalculationResultDto } from '@carbonsite/types';
import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_TICK_DISPLAY,
  CHART_TICK_MONO,
  CHART_AXIS_LINE,
  CHART_GRID_STROKE,
} from '../../lib/chart-tokens';

interface Props {
  history: CalculationResultDto[];
}

export function HistoryLineChart({ history }: Props) {
  if (history.length < 2) return null;

  // Oldest first for the chart
  const data = [...history]
    .reverse()
    .map((entry) => ({
      date: new Date(entry.createdAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
      }),
      co2: Math.round(entry.totalCo2Kg / 1000),
    }));

  return (
    <div className="card p-4 flex flex-col gap-3">
      <p className="font-display font-bold text-sm">Évolution CO₂</p>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} />
          <XAxis
            dataKey="date"
            tick={CHART_TICK_DISPLAY}
            axisLine={CHART_AXIS_LINE}
            tickLine={false}
          />
          <YAxis
            unit="t"
            tick={CHART_TICK_MONO}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            formatter={(value) => {
              const n = typeof value === 'number' ? value : 0;
              return [`${n} t CO₂e`, 'Total CO₂e'];
            }}
            contentStyle={CHART_TOOLTIP_STYLE}
          />
          <Line
            type="monotone"
            dataKey="co2"
            stroke={CHART_COLORS.capgeminiBlue}
            strokeWidth={3}
            dot={{ fill: CHART_COLORS.capgeminiVibrant, stroke: CHART_COLORS.ink, strokeWidth: 2, r: 5 }}
            activeDot={{ fill: CHART_COLORS.capgeminiBlue, stroke: CHART_COLORS.ink, strokeWidth: 2, r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
