import { Button } from '../../../components/ui/Button.jsx';

const inputClass = 'min-h-11 rounded border border-input bg-card px-3';

function NumberInput({ label, value, onChange, min, max, placeholder }) {
  return (
    <label className="grid gap-1">
      {label}
      <input
        className={inputClass}
        type="number"
        min={min}
        max={max}
        value={value}
        placeholder={String(placeholder)}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function ScheduleForm({
  tournament,
  venues,
  values,
  update,
  busy,
  error,
  validation,
  onPreview,
  onClear,
}) {
  return (
    <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={onPreview}>
      <label className="grid gap-1">
        Start date
        <input
          className={inputClass}
          type="date"
          value={values.startDate}
          onChange={(event) => update('startDate', event.target.value)}
        />
      </label>
      <label className="grid gap-1">
        End date
        <input
          className={inputClass}
          type="date"
          value={values.endDate}
          onChange={(event) => update('endDate', event.target.value)}
        />
      </label>
      <label className="grid gap-1">
        Daily start
        <input
          className={inputClass}
          type="time"
          value={values.dailyStart}
          onChange={(event) => update('dailyStart', event.target.value)}
        />
      </label>
      <label className="grid gap-1">
        Daily end
        <input
          className={inputClass}
          type="time"
          value={values.dailyEnd}
          onChange={(event) => update('dailyEnd', event.target.value)}
        />
      </label>
      <fieldset className="grid gap-2 md:col-span-2">
        <legend className="font-semibold">Tournament venues</legend>
        {!venues.length && (
          <p>No active tournament venues. Add or activate a venue first.</p>
        )}
        {venues.map((venue) => (
          <label className="flex items-center gap-2" key={venue.id}>
            <input
              type="checkbox"
              checked={values.venueIds.includes(String(venue.id))}
              onChange={(event) =>
                update(
                  'venueIds',
                  event.target.checked
                    ? [...values.venueIds, String(venue.id)]
                    : values.venueIds.filter((id) => id !== String(venue.id)),
                )
              }
            />
            {venue.name}
          </label>
        ))}
      </fieldset>
      <label className="grid gap-1">
        Skip dates (comma separated)
        <input
          className={inputClass}
          value={values.skipDates}
          onChange={(event) => update('skipDates', event.target.value)}
          placeholder="2027-01-12, 2027-01-15"
        />
      </label>
      <NumberInput
        label="Match duration override (minutes)"
        value={values.duration}
        onChange={(value) => update('duration', value)}
        min="1"
        max="1440"
        placeholder={tournament.rules?.match_duration_minutes ?? 60}
      />
      <NumberInput
        label="Venue turnover override (minutes)"
        value={values.breakMinutes}
        onChange={(value) => update('breakMinutes', value)}
        min="1"
        max="1440"
        placeholder={tournament.rules?.break_minutes_between_matches ?? 15}
      />
      <NumberInput
        label="Team rest override (minutes)"
        value={values.restMinutes}
        onChange={(value) => update('restMinutes', value)}
        min="1"
        max="10080"
        placeholder={tournament.rules?.team_rest_minutes ?? 60}
      />
      <label className="flex items-center gap-2 md:col-span-2">
        <input
          type="checkbox"
          checked={values.overwrite}
          onChange={(event) => update('overwrite', event.target.checked)}
        />
        Overwrite existing scheduled matches
      </label>
      {validation && (
        <p role="alert" className="text-red-700 md:col-span-2">
          {validation}
        </p>
      )}
      {error && (
        <p role="alert" className="text-red-700 md:col-span-2">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2 md:col-span-2">
        <Button type="submit" disabled={busy}>
          {busy ? 'Working…' : 'Preview'}
        </Button>
        <Button type="button" variant="secondary" onClick={onClear}>
          Clear schedule
        </Button>
      </div>
    </form>
  );
}
