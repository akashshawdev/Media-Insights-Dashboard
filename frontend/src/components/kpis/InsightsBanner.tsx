import type { PeriodComparison, ChannelMetric } from '../../types';
import { signedPct } from '../../utils/format';

interface Props {
  comparison: PeriodComparison | null;
  channelData: ChannelMetric[];
}

function generateInsights(comparison: PeriodComparison | null, channelData: ChannelMetric[]): string[] {
  const insights: string[] = [];

  if (comparison?.changes) {
    const { ctr, conversions, cost } = comparison.changes;
    if (ctr !== null) {
      insights.push(
        ctr >= 0
          ? `📈 CTR improved ${signedPct(ctr)} compared to the previous period — ads are resonating better.`
          : `📉 CTR dropped ${signedPct(ctr)} vs previous period — consider refreshing creatives.`,
      );
    }
    if (conversions !== null && conversions > 10) {
      insights.push(`🎯 Conversions surged ${signedPct(conversions)} — a strong signal of campaign effectiveness.`);
    }
    if (cost !== null && conversions !== null && cost < conversions) {
      insights.push(`💡 Spend grew slower than conversions — efficiency is improving.`);
    }
  }

  if (channelData.length > 0) {
    const top = channelData[0];
    insights.push(`🏆 ${top.channel} is the top-converting channel with ${Number(top.total_conversions).toLocaleString()} conversions.`);

    const highest = [...channelData].sort((a, b) => +a.ctr - +b.ctr).reverse()[0];
    insights.push(`⚡ ${highest.channel} has the highest CTR at ${Number(highest.ctr).toFixed(2)}% — great audience targeting.`);
  }

  return insights;
}

export function InsightsBanner({ comparison, channelData }: Props) {
  const insights = generateInsights(comparison, channelData);
  if (!insights.length) return null;

  return (
    <div className="insights-banner">
      <div className="insights-header">
        <span className="insights-label">AI Insights</span>
      </div>
      <div className="insights-list">
        {insights.map((text, i) => (
          <div key={i} className="insight-item">{text}</div>
        ))}
      </div>
    </div>
  );
}
