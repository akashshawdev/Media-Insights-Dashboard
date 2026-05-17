const BASE = '/api';

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  ).toString();
  const url = qs ? `${BASE}${path}?${qs}` : `${BASE}${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

export const api = {
  getKPIs:              (p: Record<string, string>) => get<{ data: unknown }>('/analytics/kpis', p),
  getChannelComparison: (p: Record<string, string>) => get<{ data: unknown }>('/analytics/channel-comparison', p),
  getTopCampaigns:      (p: Record<string, string>) => get<{ data: unknown }>('/analytics/top-campaigns', p),
  getTimeSeries:        (p: Record<string, string>) => get<{ data: unknown }>('/performance/time-series', p),
  getPeriodComparison:  (p: Record<string, string>) => get<{ data: unknown }>('/performance/comparison', p),
  getCampaigns:         (p: Record<string, string>) => get<{ data: unknown }>('/campaigns', p),
  getChannels:          ()                          => get<{ data: string[] }>('/campaigns/channels'),
};
