const { Op } = require('sequelize');
const {
  AuditLog,
  Match,
  Team,
  Tournament,
  TournamentVenue,
  Venue,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { addMinutes } = require('./time');

function notFound() {
  return new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
}

async function tournamentById(id, transaction, lock = false) {
  const tournament = await Tournament.findByPk(id, {
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });
  if (!tournament) throw notFound();
  return tournament;
}

async function assertVenues(tournamentId, venueIds, transaction) {
  const links = await TournamentVenue.findAll({
    where: { tournament_id: tournamentId, venue_id: venueIds },
    transaction,
  });
  const linked = new Set(links.map((row) => String(row.venue_id)));
  const venues = await Venue.findAll({
    where: { id: venueIds, active: true },
    transaction,
  });
  const active = new Set(venues.map((row) => String(row.id)));
  const invalid = venueIds.filter(
    (id) => !linked.has(String(id)) || !active.has(String(id)),
  );
  if (invalid.length)
    throw new AppError(
      400,
      'INVALID_VENUES',
      'Choose active venues assigned to this tournament',
      { venue_ids: invalid },
    );
  return venues;
}

async function lockResources(venueIds, teamIds, transaction) {
  const venues = [...new Set(venueIds.map(String))].sort();
  const teams = [...new Set(teamIds.filter(Boolean).map(String))].sort();
  if (venues.length)
    await Venue.findAll({
      where: { id: venues },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
  if (teams.length)
    await Team.findAll({
      where: { id: teams },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
}

async function tournamentMatches(id, transaction, lock = false) {
  return Match.findAll({
    where: { tournament_id: id },
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
    order: [
      ['round', 'ASC'],
      ['match_no', 'ASC'],
    ],
  });
}

async function bookedIntervals(excludedIds = [], transaction) {
  const rows = await Match.findAll({
    where: {
      scheduled_at: { [Op.ne]: null },
      ...(excludedIds.length ? { id: { [Op.notIn]: excludedIds } } : {}),
    },
    include: [{ model: Tournament, as: 'tournament', attributes: ['rules'] }],
    transaction,
  });
  return rows.map((row) => {
    const rules = row.tournament.rules ?? {};
    const settings = row.detail?.schedule_settings ?? {};
    const duration =
      settings.match_duration_minutes ?? rules.match_duration_minutes ?? 60;
    return {
      match_id: row.id,
      venue_id: row.venue_id,
      scheduled_at: row.scheduled_at,
      end_at: addMinutes(row.scheduled_at, duration),
      team_ids: [row.team_a_id, row.team_b_id].filter(Boolean),
      break_minutes_between_matches:
        settings.break_minutes_between_matches ??
        rules.break_minutes_between_matches ??
        15,
      team_rest_minutes:
        settings.team_rest_minutes ?? rules.team_rest_minutes ?? 60,
    };
  });
}

function optionsFor(tournament, body) {
  const rules = tournament.rules ?? {};
  return {
    ...body,
    match_duration_minutes:
      body.match_duration_minutes ?? rules.match_duration_minutes ?? 60,
    break_minutes_between_matches:
      body.break_minutes_between_matches ??
      rules.break_minutes_between_matches ??
      15,
    team_rest_minutes: body.team_rest_minutes ?? rules.team_rest_minutes ?? 60,
    tournament_format: tournament.format,
    time_zone: process.env.INSTITUTE_TIME_ZONE || 'Asia/Kolkata',
  };
}

async function audit(
  userId,
  action,
  entity,
  entityId,
  oldValue,
  newValue,
  transaction,
) {
  return AuditLog.create(
    {
      user_id: userId,
      action,
      entity,
      entity_id: entityId,
      old_value: oldValue,
      new_value: newValue,
    },
    { transaction },
  );
}

module.exports = {
  assertVenues,
  audit,
  bookedIntervals,
  lockResources,
  notFound,
  optionsFor,
  tournamentById,
  tournamentMatches,
};
