import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
} from '../../lib/chart-tokens';

interface Props {
  constructionCo2Kg: number;
  operationCo2Kg: number;
}

const DONUT_COLORS = [CHART_COLORS.capgeminiBlue, CHART_COLORS.capgeminiLight];
const LEGEND_STYLE = {
  fontFamily: 'var(--font-display, "Space Grotesk", sans-serif)',
  fontWeight: 700,
  fontSize: 12,
};

export function EmissionsDonutChart({ constructionCo2Kg, operationCo2Kg }: Props) {
  const total = constructionCo2Kg + operationCo2Kg;
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-ink/40 font-display text-sm">
        Aucune donnée
      </div>
    );
  }

  const data = [
    { name: 'Construction', value: constructionCo2Kg },
    { name: 'Exploitation', value: operationCo2Kg },
  ];

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
          strokeWidth={2}
          stroke={CHART_COLORS.ink}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={DONUT_COLORS[index % DONUT_COLORS.length] ?? CHART_COLORS.ink} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => {
            const n = typeof value === 'number' ? value : 0;
            return [`${(n / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} t CO₂e`, ''];
          }}
          contentStyle={CHART_TOOLTIP_STYLE}
        />
        <Legend
          iconType="square"
          iconSize={12}
          formatter={(value) => (
            <span style={LEGEND_STYLE}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
