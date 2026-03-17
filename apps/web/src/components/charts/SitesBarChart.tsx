import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { DashboardSiteItemDto } from '@carbonsite/types';
import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  CHART_TICK_DISPLAY,
  CHART_TICK_MONO,
  CHART_AXIS_LINE,
  CHART_GRID_STROKE,
} from '../../lib/chart-tokens';

interface Props {
  sites: DashboardSiteItemDto[];
}

export function SitesBarChart({ sites }: Props) {
  if (sites.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-ink/40 font-display text-sm">
        Aucune donnée
      </div>
    );
  }

  const data = sites
    .filter((s) => s.latestTotalCo2Kg !== null)
    .map((s) => ({
      name: s.name.length > 14 ? s.name.slice(0, 13) + '…' : s.name,
      co2: Math.round((s.latestTotalCo2Kg ?? 0) / 1000),
    }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
        <XAxis
          dataKey="name"
          tick={CHART_TICK_DISPLAY}
          axisLine={CHART_AXIS_LINE}
          tickLine={false}
        />
        <YAxis
          unit=" t"
          tick={CHART_TICK_MONO}
          axisLine={false}
          tickLine={false}
          width={46}
        />
        <Tooltip
          formatter={(value) => {
            const n = typeof value === 'number' ? value : 0;
            return [`${n} t CO₂e`, 'Total CO₂e'];
          }}
          contentStyle={CHART_TOOLTIP_STYLE}
        />
        <Bar dataKey="co2" strokeWidth={2} stroke={CHART_COLORS.ink} radius={0}>
          {data.map((_, index) => (
            <Cell key={index} fill={CHART_COLORS.capgeminiVibrant} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
