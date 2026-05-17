import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import type { TimeSeriesPoint } from '../../types';
import { fmtDate, fmtMonth, fmtNum } from '../../utils/format';

interface Props {
  data: TimeSeriesPoint[];
  granularity: string;
  loading: boolean;
}

const PALETTE = { clicks: '#6366f1', conversions: '#10b981', impressions: '#94a3b8' };

export function TrendChart({ data, granularity, loading }: Props) {
  const fmt = granularity === 'monthly' ? fmtMonth : fmtDate;

  return (
    <div className="chart-card">
      <h3 className="chart-title">Performance Trend</h3>
      {loading ? (
        <div className="chart-skeleton" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
            <XAxis
              dataKey="period"
              tickFormatter={fmt}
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
              itemStyle={{ color: '#94a3b8' }}
              labelFormatter={fmt}
              formatter={(v: number) => fmtNum(v)}
            />
            <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
            <Line type="monotone" dataKey="impressions" stroke={PALETTE.impressions} strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="clicks"      stroke={PALETTE.clicks}      strokeWidth={2}   dot={false} />
            <Line type="monotone" dataKey="conversions" stroke={PALETTE.conversions} strokeWidth={2}   dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
