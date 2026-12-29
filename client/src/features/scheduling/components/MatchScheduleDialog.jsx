import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { scheduleErrorMessage, updateMatchSchedule } from '../api.js';
import { toLocalDateTimeInput } from '../../fixtures/time.js';

export function MatchScheduleDialog({ match, venues, onClose, onSaved }) {
  const [venueId, setVenueId] = useState(String(match.venue_id ?? ''));
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDateTimeInput(match.scheduled_at),
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    if (!venueId || !scheduledAt) {
      setError('Choose a venue and local date and time.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await updateMatchSchedule(match.id, {
        venue_id: Number(venueId),
        scheduled_at: scheduledAt,
      });
      await onSaved();
      onClose();
    } catch (reason) {
      setError(scheduleErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="edit-schedule-title"
    >
      <form
        className="w-full max-w-md rounded-xl bg-card p-6 text-ink shadow-xl"
        onSubmit={save}
      >
        <h3 id="edit-schedule-title" className="text-2xl">
          Edit time and venue
        </h3>
        <label className="mt-4 grid gap-1">
          Venue
          <select
            className="min-h-11 rounded border border-input bg-card px-3"
            value={venueId}
            onChange={(event) => setVenueId(event.target.value)}
          >
            <option value="">Choose venue</option>
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-3 grid gap-1">
          Local date and time
          <input
            className="min-h-11 rounded border border-input bg-card px-3"
            type="datetime-local"
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
          />
        </label>
        {error && (
          <p className="mt-3 text-red-700" role="alert">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save schedule'}
          </Button>
        </div>
      </form>
    </div>
  );
}
