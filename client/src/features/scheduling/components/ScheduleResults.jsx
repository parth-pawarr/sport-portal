import { Button } from '../../../components/ui/Button.jsx';
import { formatScheduledAt } from '../../fixtures/time.js';

export function ScheduleResults({ preview, matches, venues, onApply }) {
  const matchById = new Map(matches.map((match) => [String(match.id), match]));
  const venueById = new Map(venues.map((venue) => [String(venue.id), venue]));
  return (
    <section className="mt-5" aria-label="Schedule preview">
      <h4 className="text-xl font-semibold">
        Proposed slots ({preview.assignments.length})
      </h4>
      {preview.assignments.length ? (
        <ul className="mt-2 divide-y divide-line">
          {preview.assignments.map((slot) => (
            <li className="py-2" key={slot.match_id}>
              Match{' '}
              {matchById.get(String(slot.match_id))?.match_no ?? slot.match_id}
              {' · '}
              {formatScheduledAt(slot.scheduled_at)}
              {' · '}
              {venueById.get(String(slot.venue_id))?.name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2">No proposed slots.</p>
      )}
      <h4 className="mt-4 text-xl font-semibold">Unscheduled matches</h4>
      {preview.unscheduled.length ? (
        <ul className="list-disc pl-5">
          {preview.unscheduled.map((row) => (
            <li key={row.match_id}>
              Match{' '}
              {matchById.get(String(row.match_id))?.match_no ?? row.match_id}:{' '}
              {row.reason}
            </li>
          ))}
        </ul>
      ) : (
        <p>None</p>
      )}
      <Button
        className="mt-4"
        onClick={onApply}
        disabled={!preview.assignments.length}
      >
        Apply schedule
      </Button>
    </section>
  );
}
