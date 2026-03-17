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

interface Props {
  sites: DashboardSiteItemDto[];
}

const BAR_COLOR = '#17ABDA'; // capgemini-vibrant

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
        <CartesianGrid strokeDasharray="3 3" stroke="#0a0a0a22" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 11, fill: '#0a0a0a' }}
          axisLine={{ stroke: '#0a0a0a', strokeWidth: 2 }}
          tickLine={false}
        />
        <YAxis
          unit=" t"
          tick={{ fontFamily: 'DM Mono', fontWeight: 700, fontSize: 10, fill: '#0a0a0a' }}
          axisLine={false}
          tickLine={false}
          width={46}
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
        <Bar dataKey="co2" strokeWidth={2} stroke="#0a0a0a" radius={0}>
          {data.map((_, index) => (
            <Cell key={index} fill={BAR_COLOR} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
