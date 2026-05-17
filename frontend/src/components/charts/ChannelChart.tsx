import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { ChannelMetric } from '../../types';
import { fmtNum } from '../../utils/format';

interface Props {
  data: ChannelMetric[];
  loading: boolean;
}

export function ChannelChart({ data, loading }: Props) {
  return (
    <div className="chart-card">
      <h3 className="chart-title">Channel Comparison</h3>
      {loading ? (
        <div className="chart-skeleton" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
            <XAxis
              dataKey="channel"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => fmtNum(v)}
            />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(v: number) => fmtNum(v)}
            />
            <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
            <Bar dataKey="total_clicks"      name="Clicks"      fill="#6366f1" radius={[4,4,0,0]} />
            <Bar dataKey="total_conversions" name="Conversions" fill="#10b981" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
