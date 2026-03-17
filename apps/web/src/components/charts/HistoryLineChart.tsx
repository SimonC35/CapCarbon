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
          <CartesianGrid strokeDasharray="3 3" stroke="#0a0a0a22" />
          <XAxis
            dataKey="date"
            tick={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 10, fill: '#0a0a0a' }}
            axisLine={{ stroke: '#0a0a0a', strokeWidth: 2 }}
            tickLine={false}
          />
          <YAxis
            unit="t"
            tick={{ fontFamily: 'DM Mono', fontWeight: 700, fontSize: 10, fill: '#0a0a0a' }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            formatter={(value) => {
            const n = typeof value === 'number' ? value : 0;
            return [`${n} t CO₂e`, 'Total CO₂e'];
          }}
            contentStyle={{
              border: '2px solid #0a0a0a',
              borderRadius: 0,
              fontFamily: 'Space Grotesk',
              fontWeight: 700,
              fontSize: 12,
              backgroundColor: '#f5f0e8',
            }}
          />
          <Line
            type="monotone"
            dataKey="co2"
            stroke="#0a0a0a"
            strokeWidth={3}
            dot={{ fill: '#c8f04a', stroke: '#0a0a0a', strokeWidth: 2, r: 5 }}
            activeDot={{ fill: '#ff6b4a', stroke: '#0a0a0a', strokeWidth: 2, r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
