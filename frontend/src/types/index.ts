export interface Campaign {
  campaign_id: string;
  name: string;
  channel: string;
  status: string;
  budget: number;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_cost: number;
  ctr: number;
  conversion_rate: number;
  cost_per_conversion: number;
}

export interface KPIs {
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_cost: number;
  ctr: number;
  conversion_rate: number;
  cost_per_conversion: number;
}

export interface ChannelMetric {
  channel: string;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_cost: number;
  ctr: number;
  cost_per_conversion: number;
}

export interface TimeSeriesPoint {
  period: string;
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  ctr: number;
}

export interface PeriodChange {
  impressions: number | null;
  clicks: number | null;
  conversions: number | null;
  cost: number | null;
  ctr: number | null;
}

export interface PeriodComparison {
  current: KPIs;
  previous: KPIs;
  changes: PeriodChange;
}

export interface Filters {
  startDate: string;
  endDate: string;
  channel: string;
  granularity: 'daily' | 'weekly' | 'monthly';
}
