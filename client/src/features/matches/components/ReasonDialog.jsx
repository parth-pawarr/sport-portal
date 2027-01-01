import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';

export function ReasonDialog({
  title,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const invalid = trimmed.length < 3 || trimmed.length > 500;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-reason-title"
    >
      <div className="w-full max-w-md rounded-xl bg-card p-6 text-ink shadow-xl">
        <h3 id="match-reason-title" className="text-2xl">
          {title}
        </h3>
        <label
          className="mt-4 block text-sm font-semibold"
          htmlFor="match-status-reason"
        >
          Reason (3–500 characters)
        </label>
        <textarea
          id="match-status-reason"
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="mt-1 w-full rounded border border-input bg-card px-3 py-2 text-ink"
        />
        {reason.length > 0 && invalid && (
          <p className="mt-1 text-sm text-red-700" role="alert">
            Enter a reason between 3 and 500 characters.
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            Back
          </Button>
          <Button disabled={busy || invalid} onClick={() => onConfirm(trimmed)}>
            {busy ? 'Working…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
