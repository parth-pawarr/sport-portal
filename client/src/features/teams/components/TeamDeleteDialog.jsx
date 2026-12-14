import { Button } from '../../../components/ui/Button.jsx';

export function TeamDeleteDialog({ team, onConfirm, onCancel }) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-team-title"
      className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5"
    >
      <h2 id="delete-team-title" className="font-semibold">
        Delete {team.name}?
      </h2>
      <p className="mt-2 text-sm">
        The team and its member assignments will be removed.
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
