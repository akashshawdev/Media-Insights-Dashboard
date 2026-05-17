import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { ChannelMetric } from '../../types';
import { fmtNum } from '../../utils/format';

interface Props { data: ChannelMetric[]; loading: boolean; }

const COLORS = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];

export function ChannelPieChart({ data, loading }: Props) {
  const pieData = data.map(d => ({ name: d.channel, value: +d.total_conversions }));

  return (
    <div className="chart-card">
      <h3 className="chart-title">Conversions by Channel</h3>
      {loading ? (
        <div className="chart-skeleton" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
            >
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
              formatter={(v: number) => fmtNum(v)}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
