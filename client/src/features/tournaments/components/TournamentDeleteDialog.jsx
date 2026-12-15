import { Button } from '../../../components/ui/Button.jsx';

export function TournamentDeleteDialog({ tournament, onConfirm, onCancel }) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-tournament-title"
      className="mt-5 rounded-xl border border-red-200 bg-red-50 p-5"
    >
      <h2 id="delete-tournament-title" className="font-semibold">
        Delete {tournament.name}?
      </h2>
      <p className="mt-2 text-sm">
        This draft tournament and its team and venue assignments will be
        removed.
      </p>
      <div className="mt-4 flex gap-3">
        <Button onClick={onConfirm}>Confirm delete</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
