import type { Filters } from '../../types';

interface Props {
  filters: Filters;
  channels: string[];
  onChange: (f: Partial<Filters>) => void;
}

export function FilterBar({ filters, channels, onChange }: Props) {
  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label>From</label>
        <input
          type="date"
          value={filters.startDate}
          onChange={e => onChange({ startDate: e.target.value })}
        />
      </div>
      <div className="filter-group">
        <label>To</label>
        <input
          type="date"
          value={filters.endDate}
          onChange={e => onChange({ endDate: e.target.value })}
        />
      </div>
      <div className="filter-group">
        <label>Channel</label>
        <select value={filters.channel} onChange={e => onChange({ channel: e.target.value })}>
          <option value="">All Channels</option>
          {channels.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="filter-group">
        <label>Granularity</label>
        <select
          value={filters.granularity}
          onChange={e => onChange({ granularity: e.target.value as Filters['granularity'] })}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>
    </div>
  );
}
