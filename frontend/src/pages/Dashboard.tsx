import { useState } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { KPICards } from '../components/kpis/KPICards';
import { TrendChart } from '../components/charts/TrendChart';
import { ChannelChart } from '../components/charts/ChannelChart';
import { ChannelPieChart } from '../components/charts/ChannelPieChart';
import { TopCampaignsTable } from '../components/kpis/TopCampaignsTable';
import { InsightsBanner } from '../components/kpis/InsightsBanner';
import { FilterBar } from '../components/filters/FilterBar';
import type { Filters } from '../types';

const DEFAULT_FILTERS: Filters = {
  startDate:   '2024-01-01',
  endDate:     '2024-12-31',
  channel:     '',
  granularity: 'monthly',
};

export function Dashboard() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const { kpis, channelData, topCampaigns, timeSeries, periodComparison, channels, loading, error } =
    useDashboard(filters);

  function handleFilterChange(partial: Partial<Filters>) {
    setFilters(f => ({ ...f, ...partial }));
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dash-header">
        <div className="dash-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-name">Media Insights</span>
        </div>
        <div className="dash-subtitle">Campaign Performance Dashboard</div>
      </header>

      {/* Filters */}
      <FilterBar filters={filters} channels={channels} onChange={handleFilterChange} />

      {/* Error */}
      {error && <div className="error-banner">⚠ {error}</div>}

      {/* Insights */}
      <InsightsBanner comparison={periodComparison} channelData={channelData} />

      {/* KPIs */}
      <KPICards kpis={kpis} comparison={periodComparison} loading={loading} />

      {/* Charts row 1 */}
      <div className="chart-row">
        <TrendChart data={timeSeries} granularity={filters.granularity} loading={loading} />
      </div>

      {/* Charts row 2 */}
      <div className="chart-row two-col">
        <ChannelChart data={channelData} loading={loading} />
        <ChannelPieChart data={channelData} loading={loading} />
      </div>

      {/* Top campaigns */}
      <TopCampaignsTable campaigns={topCampaigns} loading={loading} />
    </div>
  );
}
