import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { SportTag } from '../../../components/ui/SportTag.jsx';
import { StatusPill } from '../../../components/ui/StatusPill.jsx';

export function TournamentSummary({
  tournament,
  id,
  canManage,
  busy,
  onPublish,
}) {
  return (
    <>
      <section className="rounded-xl bg-navy p-5 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SportTag>{tournament.sport.name}</SportTag>
              <StatusPill status={tournament.status} />
            </div>
            <h1 className="mt-4 text-5xl text-white sm:text-6xl">
              {tournament.name}
            </h1>
            <p className="mt-3 capitalize text-muted-dark-light">
              {tournament.format.replaceAll('_', ' ')} · {tournament.start_date}{' '}
              to {tournament.end_date}
            </p>
          </div>
          {canManage && tournament.status === 'draft' && (
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/tournaments/${id}/edit`}
                className="inline-flex min-h-11 items-center rounded-lg border border-muted-dark px-4 text-sm font-semibold text-white"
              >
                Edit rules
              </Link>
              <Button disabled={busy} onClick={onPublish}>
                Publish
              </Button>
            </div>
          )}
        </div>
      </section>
      <Card className="mt-5 p-5">
        <h2 className="text-3xl">Rules summary</h2>
        <p className="mt-4">
          Points: win {tournament.rules.points.win}, draw{' '}
          {tournament.rules.points.draw}, loss {tournament.rules.points.loss}
        </p>
        <p className="mt-2 text-muted">
          Tie-break order: {tournament.rules.tie_break_order.join(' → ')}
        </p>
        <p className="mt-2 text-muted">
          Walkover grace: {tournament.rules.walkover_grace_minutes} minutes
        </p>
      </Card>
    </>
  );
}
