import { Button } from '../../../components/ui/Button.jsx';

export function ScheduleConfirmDialog({ action, busy, onCancel, onConfirm }) {
  const clearing = action === 'clear';
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={
        clearing ? 'Confirm clear schedule' : 'Confirm apply schedule'
      }
    >
      <div className="w-full max-w-md rounded-xl bg-card p-6 text-ink shadow-xl">
        <h4 className="text-2xl">
          {clearing ? 'Clear scheduled matches?' : 'Apply this schedule?'}
        </h4>
        <p className="mt-3">
          {clearing
            ? 'This clears venue and time from scheduled matches only.'
            : 'The server recomputes the schedule before saving.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="button" disabled={busy} onClick={onConfirm}>
            {busy ? 'Working…' : clearing ? 'Clear schedule' : 'Apply'}
          </Button>
        </div>
      </div>
    </div>
  );
}
