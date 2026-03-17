import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { ComparisonSiteDto } from '@carbonsite/types';
import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_TICK_DISPLAY,
  CHART_TICK_MONO,
  CHART_AXIS_LINE,
} from '../../lib/chart-tokens';

interface ComparisonBarChartProps {
  sites: ComparisonSiteDto[];
  highestEmitterId: string;
}

export function ComparisonBarChart({ sites, highestEmitterId }: ComparisonBarChartProps) {
  const data = sites.map((s) => ({
    name: s.name.length > 14 ? s.name.slice(0, 12) + '…' : s.name,
    id: s.id,
    Construction: Math.round(s.constructionCo2Kg),
    Exploitation: Math.round(s.operationCo2Kg),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <XAxis
          dataKey="name"
          tick={{ ...CHART_TICK_DISPLAY, fontSize: 11 }}
          axisLine={CHART_AXIS_LINE}
          tickLine={false}
        />
        <YAxis
          tick={CHART_TICK_MONO}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) =>
            v >= 1000 ? `${(v / 1000).toFixed(0)}t` : `${v}kg`
          }
        />
        <Tooltip
          formatter={(value, name) => {
            const v = typeof value === 'number' ? value : 0;
            return [v >= 1000 ? `${(v / 1000).toFixed(2)} t CO₂e` : `${v} kg CO₂e`, name];
          }}
          contentStyle={CHART_TOOLTIP_STYLE}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)', fontWeight: 700 }}
        />
        <Bar dataKey="Construction" stackId="a" fill={CHART_COLORS.capgeminiBlue} radius={0}>
          {data.map((entry) => (
            <Cell
              key={entry.id}
              fill={entry.id === highestEmitterId ? CHART_COLORS.capgeminiBlue : CHART_COLORS.capgeminiDark}
            />
          ))}
        </Bar>
        <Bar dataKey="Exploitation" stackId="a" fill={CHART_COLORS.capgeminiVibrant} radius={0}>
          {data.map((entry) => (
            <Cell
              key={entry.id}
              fill={entry.id === highestEmitterId ? CHART_COLORS.capgeminiVibrant : CHART_COLORS.capgeminiLight}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
