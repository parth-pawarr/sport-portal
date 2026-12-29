import { useMemo, useState } from 'react';
import { Card } from '../../../components/ui/Card.jsx';
import {
  applySchedule,
  clearSchedule,
  previewSchedule,
  scheduleErrorMessage,
} from '../api.js';
import { ScheduleConfirmDialog } from './ScheduleConfirmDialog.jsx';
import { ScheduleForm } from './ScheduleForm.jsx';
import { ScheduleResults } from './ScheduleResults.jsx';

export function SchedulePanel({ tournament, matches, onScheduleChanged }) {
  const venues = useMemo(
    () => (tournament.venues ?? []).filter((venue) => venue.active !== false),
    [tournament.venues],
  );
  const [values, setValues] = useState({
    startDate: tournament.start_date,
    endDate: tournament.end_date,
    dailyStart: '09:00',
    dailyEnd: '17:00',
    venueIds: venues.map((venue) => String(venue.id)),
    skipDates: '',
    duration: '',
    breakMinutes: '',
    restMinutes: '',
    overwrite: false,
  });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [validation, setValidation] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (key, value) => {
    setPreview(null);
    setValues((current) => ({ ...current, [key]: value }));
  };

  function body() {
    return {
      start_date: values.startDate,
      end_date: values.endDate,
      daily_start_time: values.dailyStart,
      daily_end_time: values.dailyEnd,
      venue_ids: values.venueIds.map(Number),
      skip_dates: values.skipDates
        .split(',')
        .map((date) => date.trim())
        .filter(Boolean),
      ...(values.duration
        ? { match_duration_minutes: Number(values.duration) }
        : {}),
      ...(values.breakMinutes
        ? { break_minutes_between_matches: Number(values.breakMinutes) }
        : {}),
      ...(values.restMinutes
        ? { team_rest_minutes: Number(values.restMinutes) }
        : {}),
      overwrite: values.overwrite,
    };
  }

  async function previewPlan(event) {
    event.preventDefault();
    setError('');
    setValidation('');
    if (
      !values.startDate ||
      !values.endDate ||
      values.endDate < values.startDate
    )
      return setValidation('Choose a valid date range.');
    if (
      !values.dailyStart ||
      !values.dailyEnd ||
      values.dailyStart >= values.dailyEnd
    )
      return setValidation('The daily end time must be after the start time.');
    if (!values.venueIds.length)
      return setValidation('Select at least one active venue.');
    setBusy(true);
    try {
      setPreview(await previewSchedule(tournament.id, body()));
    } catch (reason) {
      setError(scheduleErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function runConfirmed() {
    setBusy(true);
    setError('');
    try {
      if (confirm === 'clear') await clearSchedule(tournament.id);
      else await applySchedule(tournament.id, body());
      setConfirm('');
      setPreview(null);
      await onScheduleChanged();
    } catch (reason) {
      setError(scheduleErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-4 p-4" aria-label="Schedule matches">
      <h3 className="text-2xl">Schedule</h3>
      <ScheduleForm
        tournament={tournament}
        venues={venues}
        values={values}
        update={update}
        busy={busy}
        error={error}
        validation={validation}
        onPreview={previewPlan}
        onClear={() => setConfirm('clear')}
      />
      {preview && (
        <ScheduleResults
          preview={preview}
          matches={matches}
          venues={venues}
          onApply={() => setConfirm('apply')}
        />
      )}
      {confirm && (
        <ScheduleConfirmDialog
          action={confirm}
          busy={busy}
          onCancel={() => setConfirm('')}
          onConfirm={runConfirmed}
        />
      )}
    </Card>
  );
}
