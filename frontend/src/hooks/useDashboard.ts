import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';
import type { KPIs, ChannelMetric, Campaign, TimeSeriesPoint, PeriodComparison, Filters } from '../types';

interface DashboardData {
  kpis:              KPIs | null;
  channelData:       ChannelMetric[];
  topCampaigns:      Campaign[];
  timeSeries:        TimeSeriesPoint[];
  periodComparison:  PeriodComparison | null;
  channels:          string[];
  loading:           boolean;
  error:             string | null;
}

export function useDashboard(filters: Filters): DashboardData & { refetch: () => void } {
  const [state, setState] = useState<DashboardData>({
    kpis:             null,
    channelData:      [],
    topCampaigns:     [],
    timeSeries:       [],
    periodComparison: null,
    channels:         [],
    loading:          true,
    error:            null,
  });

  const fetch = useCallback(async () => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const params = {
        startDate:   filters.startDate,
        endDate:     filters.endDate,
        channel:     filters.channel,
        granularity: filters.granularity,
      };

      const [kpisRes, channelRes, topRes, tsRes, cmpRes, chanRes] = await Promise.all([
        api.getKPIs(params),
        api.getChannelComparison(params),
        api.getTopCampaigns({ ...params, limit: '5' }),
        api.getTimeSeries(params),
        api.getPeriodComparison(params),
        api.getChannels(),
      ]);

      setState({
        kpis:             (kpisRes as { data: KPIs }).data,
        channelData:      (channelRes as { data: ChannelMetric[] }).data,
        topCampaigns:     (topRes as { data: Campaign[] }).data,
        timeSeries:       (tsRes as { data: TimeSeriesPoint[] }).data,
        periodComparison: (cmpRes as { data: PeriodComparison }).data,
        channels:         chanRes.data,
        loading:          false,
        error:            null,
      });
    } catch (err) {
      setState(s => ({
        ...s,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
      }));
    }
  }, [filters]);

  useEffect(() => { fetch(); }, [fetch]);

  return { ...state, refetch: fetch };
}
