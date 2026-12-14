import { Button } from '../../../components/ui/Button.jsx';

export function VenueDeleteDialog({ venue, onConfirm, onCancel }) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-venue-title"
      className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5"
    >
      <h2 id="delete-venue-title" className="font-semibold">
        Delete {venue.name}?
      </h2>
      <p className="mt-2 text-sm">This venue will be removed permanently.</p>
      <div className="mt-4 flex gap-3">
        <Button onClick={onConfirm}>Confirm delete</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
