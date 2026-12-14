import { TextField } from '../../../components/ui/TextField.jsx';

export function TournamentFilters({
  filters,
  sports,
  formats,
  statuses,
  onChange,
}) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <TextField
        label="Search by name"
        value={filters.search}
        onChange={(event) => onChange('search', event.target.value)}
      />
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Sport
        <select
          value={filters.sport_id}
          onChange={(event) => onChange('sport_id', event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">All sports</option>
          {sports.map((sport) => (
            <option key={sport.id} value={sport.id}>
              {sport.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Format
        <select
          value={filters.format}
          onChange={(event) => onChange('format', event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">All formats</option>
          {formats.map((value) => (
            <option key={value} value={value}>
              {value.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Status
        <select
          value={filters.status}
          onChange={(event) => onChange('status', event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">Visible statuses</option>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
