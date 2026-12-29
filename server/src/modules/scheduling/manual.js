const { sequelize, Match } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { firstConflict } = require('./conflicts');
const data = require('./data');
const { dependencyStart } = require('./scheduler-dependencies');
const { localDateTimeToUtc, addMinutes } = require('./time');

async function updateMatch(matchId, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const initial = await Match.findByPk(matchId, { transaction });
    if (!initial) throw new AppError(404, 'MATCH_NOT_FOUND', 'Match not found');
    const tournament = await data.tournamentById(
      initial.tournament_id,
      transaction,
      true,
    );
    const match = await Match.findByPk(matchId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!match) throw new AppError(404, 'MATCH_NOT_FOUND', 'Match not found');
    if (match.status !== 'scheduled')
      throw new AppError(
        409,
        'MATCH_NOT_SCHEDULED',
        'Only scheduled matches can be moved',
      );
    const teamIds = [match.team_a_id, match.team_b_id].filter(Boolean);
    await data.lockResources(
      [body.venue_id, match.venue_id].filter(Boolean),
      teamIds,
      transaction,
    );
    await data.assertVenues(match.tournament_id, [body.venue_id], transaction);
    const matches = await data.tournamentMatches(
      match.tournament_id,
      transaction,
    );
    const bookings = await data.bookedIntervals([match.id], transaction);
    const options = data.optionsFor(tournament, {
      break_minutes_between_matches: undefined,
      team_rest_minutes: undefined,
    });
    const saved = match.detail?.schedule_settings ?? {};
    options.match_duration_minutes =
      saved.match_duration_minutes ?? options.match_duration_minutes;
    options.break_minutes_between_matches =
      saved.break_minutes_between_matches ??
      options.break_minutes_between_matches;
    options.team_rest_minutes =
      saved.team_rest_minutes ?? options.team_rest_minutes;
    const schedule = localDateTimeToUtc(body.scheduled_at, options.time_zone);
    const dependency = dependencyStart(
      match,
      matches,
      new Map(bookings.map((row) => [String(row.match_id), row])),
      options,
    );
    if (dependency.blocked || (dependency.after && schedule < dependency.after))
      throw new AppError(
        409,
        'SCHEDULE_CONFLICT',
        'This match cannot start before its feeder matches and team rest finish',
        { match_id: match.id, dependency_not_scheduled: dependency.blocked },
      );
    const duration = options.match_duration_minutes;
    const proposed = {
      match_id: match.id,
      venue_id: body.venue_id,
      scheduled_at: schedule,
      end_at: addMinutes(schedule, duration),
      team_ids: teamIds,
    };
    const conflict = firstConflict(
      proposed,
      bookings,
      options.break_minutes_between_matches,
      options.team_rest_minutes,
    );
    if (conflict)
      throw new AppError(
        409,
        'SCHEDULE_CONFLICT',
        `This match conflicts with another ${conflict.kind} booking`,
        {
          match_id: match.id,
          conflicting_match_id: conflict.booking.match_id,
          venue_id: conflict.booking.venue_id,
          scheduled_at: conflict.booking.scheduled_at,
          conflict_type: conflict.kind,
        },
      );
    const oldValue = {
      venue_id: match.venue_id,
      scheduled_at: match.scheduled_at,
    };
    await match.update(
      { venue_id: body.venue_id, scheduled_at: schedule },
      { transaction },
    );
    await data.audit(
      userId,
      'schedule.match.update',
      'match',
      match.id,
      oldValue,
      { venue_id: body.venue_id, scheduled_at: schedule.toISOString() },
      transaction,
    );
    return match;
  });
}

async function clearTournament(tournamentId, userId) {
  return sequelize.transaction(async (transaction) => {
    await data.tournamentById(tournamentId, transaction, true);
    const matches = await data.tournamentMatches(
      tournamentId,
      transaction,
      true,
    );
    const scheduled = matches.filter(
      (row) =>
        row.status === 'scheduled' &&
        (row.venue_id != null || row.scheduled_at != null),
    );
    for (const match of scheduled) {
      const detail = { ...(match.detail ?? {}) };
      delete detail.schedule_settings;
      await match.update(
        { venue_id: null, scheduled_at: null, detail },
        { transaction },
      );
    }
    if (scheduled.length)
      await data.audit(
        userId,
        'schedule.clear',
        'tournament',
        tournamentId,
        {
          matches: scheduled.map((row) => ({
            match_id: row.id,
            venue_id: row.venue_id,
            scheduled_at: row.scheduled_at,
            schedule_settings: row.detail?.schedule_settings ?? null,
          })),
        },
        { count: scheduled.length },
        transaction,
      );
    return { cleared: scheduled.length };
  });
}

module.exports = { clearTournament, updateMatch };
