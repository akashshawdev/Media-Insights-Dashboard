import type { KPIs, PeriodComparison } from '../../types';
import { fmtNum, fmtPct, fmtCur, signedPct } from '../../utils/format';

interface Props {
  kpis: KPIs | null;
  comparison: PeriodComparison | null;
  loading: boolean;
}

interface CardDef {
  label:   string;
  value:   string;
  change:  number | null;
  icon:    string;
  accent:  string;
}

function KPICard({ label, value, change, icon, accent }: CardDef) {
  const positive = change !== null && change >= 0;
  return (
    <div className="kpi-card" style={{ '--accent': accent } as React.CSSProperties}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-body">
        <span className="kpi-label">{label}</span>
        <span className="kpi-value">{value}</span>
        {change !== null && (
          <span className={`kpi-change ${positive ? 'up' : 'down'}`}>
            {positive ? '▲' : '▼'} {signedPct(change)} vs prev period
          </span>
        )}
      </div>
    </div>
  );
}

export function KPICards({ kpis, comparison, loading }: Props) {
  if (loading || !kpis) {
    return (
      <div className="kpi-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="kpi-card skeleton" />
        ))}
      </div>
    );
  }

  const ch = comparison?.changes ?? {};

  const cards: CardDef[] = [
    { label: 'Total Impressions',    value: fmtNum(+kpis.total_impressions),     change: ch.impressions ?? null,  icon: '👁', accent: '#6366f1' },
    { label: 'Total Clicks',         value: fmtNum(+kpis.total_clicks),           change: ch.clicks ?? null,       icon: '🖱', accent: '#0ea5e9' },
    { label: 'Click-Through Rate',   value: fmtPct(+kpis.ctr),                   change: ch.ctr ?? null,          icon: '📈', accent: '#10b981' },
    { label: 'Conversions',          value: fmtNum(+kpis.total_conversions),      change: ch.conversions ?? null,  icon: '🎯', accent: '#f59e0b' },
    { label: 'Total Spend',          value: fmtCur(+kpis.total_cost),             change: ch.cost ?? null,         icon: '💰', accent: '#ef4444' },
    { label: 'Cost / Conversion',    value: fmtCur(+kpis.cost_per_conversion),    change: null,                    icon: '⚡', accent: '#8b5cf6' },
  ];

  return (
    <div className="kpi-grid">
      {cards.map(card => <KPICard key={card.label} {...card} />)}
    </div>
  );
}
