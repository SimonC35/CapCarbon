import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  constructionCo2Kg: number;
  operationCo2Kg: number;
}

const COLORS = ['#0070AD', '#A3D9F2']; // capgemini-blue, capgemini-light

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
          stroke="#0a0a0a"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length] ?? '#0a0a0a'} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => {
            const n = typeof value === 'number' ? value : 0;
            return [`${(n / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} t CO₂e`, ''];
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
        <Legend
          iconType="square"
          iconSize={12}
          formatter={(value) => (
            <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 12 }}>
              {value}
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
