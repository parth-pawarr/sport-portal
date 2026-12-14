import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';

export function TournamentSummary({
  tournament,
  id,
  canManage,
  busy,
  onPublish,
}) {
  return (
    <>
      <div className="mt-8 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">{tournament.name}</h1>
          <p className="mt-2 text-slate-600">
            {tournament.sport.name} · {tournament.format.replaceAll('_', ' ')} ·{' '}
            {tournament.status}
          </p>
          <p className="mt-1 text-slate-600">
            {tournament.start_date} to {tournament.end_date}
          </p>
        </div>
        {canManage && tournament.status === 'draft' && (
          <div className="flex gap-2">
            <Link
              to={`/tournaments/${id}/edit`}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
            >
              Edit
            </Link>
            <Button disabled={busy} onClick={onPublish}>
              Publish
            </Button>
          </div>
        )}
      </div>
      <section className="mt-8 border-t border-slate-200 pt-5">
        <h2 className="text-xl font-semibold">Rules</h2>
        <p className="mt-2">
          Points: win {tournament.rules.points.win}, draw{' '}
          {tournament.rules.points.draw}, loss {tournament.rules.points.loss}
        </p>
        <p className="mt-1">
          Tie-break order: {tournament.rules.tie_break_order.join(' → ')}
        </p>
        <p className="mt-1">
          Walkover grace: {tournament.rules.walkover_grace_minutes} minutes
        </p>
      </section>
    </>
  );
}
