const { sequelize } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { firstConflict } = require('./conflicts');
const data = require('./data');
const { createPlan } = require('./plan');

async function preview(tournamentId, body) {
  const tournament = await data.tournamentById(tournamentId);
  await data.assertVenues(tournamentId, body.venue_ids);
  const matches = await data.tournamentMatches(tournamentId);
  const plan = await createPlan(tournament, matches, body);
  return {
    assignments: plan.assignments,
    unscheduled: plan.unscheduled,
    warnings: plan.warnings,
  };
}

async function apply(tournamentId, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const tournament = await data.tournamentById(
      tournamentId,
      transaction,
      true,
    );
    const matches = await data.tournamentMatches(
      tournamentId,
      transaction,
      true,
    );
    const options = data.optionsFor(tournament, body);
    const eligible = require('./plan').eligibleMatches(matches, body.overwrite);
    const teamIds = eligible.flatMap((row) => [row.team_a_id, row.team_b_id]);
    const oldVenueIds = eligible.map((row) => row.venue_id).filter(Boolean);
    await data.lockResources(
      [...body.venue_ids, ...oldVenueIds],
      teamIds,
      transaction,
    );
    await data.assertVenues(tournamentId, body.venue_ids, transaction);
    const plan = await createPlan(tournament, matches, body, transaction);
    const latestBookings = await data.bookedIntervals(
      plan.eligible.map((row) => row.id),
      transaction,
    );
    for (const assignment of plan.assignments) {
      const conflict = firstConflict(
        assignment,
        latestBookings,
        options.break_minutes_between_matches,
        options.team_rest_minutes,
      );
      if (conflict)
        throw new AppError(
          409,
          'SCHEDULE_CONFLICT',
          'A match was scheduled into this slot while applying the schedule',
          {
            match_id: assignment.match_id,
            conflicting_match_id: conflict.booking.match_id,
            venue_id: conflict.booking.venue_id,
            scheduled_at: conflict.booking.scheduled_at,
            conflict_type: conflict.kind,
          },
        );
    }
    const oldValues = plan.eligible.map((row) => ({
      match_id: row.id,
      venue_id: row.venue_id,
      scheduled_at: row.scheduled_at,
      schedule_settings: row.detail?.schedule_settings ?? null,
    }));
    for (const assignment of plan.assignments) {
      const match = plan.eligible.find(
        (row) => String(row.id) === String(assignment.match_id),
      );
      await match.update(
        {
          venue_id: assignment.venue_id,
          scheduled_at: assignment.scheduled_at,
          detail: {
            ...(match.detail ?? {}),
            schedule_settings: {
              match_duration_minutes: options.match_duration_minutes,
              break_minutes_between_matches:
                options.break_minutes_between_matches,
              team_rest_minutes: options.team_rest_minutes,
            },
          },
        },
        { transaction },
      );
    }
    if (plan.assignments.length)
      await data.audit(
        userId,
        'schedule.apply',
        'tournament',
        tournamentId,
        { matches: oldValues },
        {
          assignments: plan.assignments,
          unscheduled: plan.unscheduled,
          schedule_settings: {
            match_duration_minutes: options.match_duration_minutes,
            break_minutes_between_matches:
              options.break_minutes_between_matches,
            team_rest_minutes: options.team_rest_minutes,
          },
        },
        transaction,
      );
    return {
      assignments: plan.assignments,
      unscheduled: plan.unscheduled,
      warnings: plan.warnings,
    };
  });
}

module.exports = { apply, preview };
