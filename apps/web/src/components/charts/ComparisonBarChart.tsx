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
          tick={{ fontSize: 11, fontFamily: 'var(--font-display, sans-serif)', fontWeight: 700 }}
          axisLine={{ stroke: '#1a1a1a', strokeWidth: 2 }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fontFamily: 'var(--font-body, sans-serif)' }}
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
          contentStyle={{
            border: '2px solid #1a1a1a',
            borderRadius: 0,
            fontFamily: 'var(--font-body, sans-serif)',
            fontSize: 12,
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-display, sans-serif)', fontWeight: 700 }}
        />
        <Bar dataKey="Construction" stackId="a" fill="#1a1a1a" radius={0}>
          {data.map((entry) => (
            <Cell
              key={entry.id}
              fill={entry.id === highestEmitterId ? '#1a1a1a' : '#555555'}
            />
          ))}
        </Bar>
        <Bar dataKey="Exploitation" stackId="a" fill="#CCFF00" radius={0}>
          {data.map((entry) => (
            <Cell
              key={entry.id}
              fill={entry.id === highestEmitterId ? '#CCFF00' : '#e6ff80'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
