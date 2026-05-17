import type { Campaign } from '../../types';
import { fmtNum, fmtPct, fmtCur } from '../../utils/format';

interface Props { campaigns: Campaign[]; loading: boolean; }

const CHANNEL_COLORS: Record<string, string> = {
  'Google Ads': '#4285F4', 'Facebook': '#1877F2', 'Instagram': '#E1306C',
  'LinkedIn': '#0A66C2', 'TikTok': '#010101', 'Email': '#10b981', 'YouTube': '#FF0000',
};

export function TopCampaignsTable({ campaigns, loading }: Props) {
  return (
    <div className="chart-card table-card">
      <h3 className="chart-title">Top Campaigns</h3>
      {loading ? (
        <div className="chart-skeleton" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Channel</th>
                <th>Impressions</th>
                <th>CTR</th>
                <th>Conversions</th>
                <th>Cost</th>
                <th>CPC</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c, i) => (
                <tr key={c.campaign_id}>
                  <td>
                    <span className="rank">#{i + 1}</span>
                    {c.name}
                  </td>
                  <td>
                    <span
                      className="channel-badge"
                      style={{ background: CHANNEL_COLORS[c.channel] + '22', color: CHANNEL_COLORS[c.channel] }}
                    >
                      {c.channel}
                    </span>
                  </td>
                  <td>{fmtNum(+c.total_impressions)}</td>
                  <td>{fmtPct(+c.ctr)}</td>
                  <td className="highlight">{fmtNum(+c.total_conversions)}</td>
                  <td>{fmtCur(+c.total_cost)}</td>
                  <td>{fmtCur(+c.cost_per_conversion)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
