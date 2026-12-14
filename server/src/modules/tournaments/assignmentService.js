const {
  Team,
  Tournament,
  TournamentTeam,
  TournamentVenue,
  Venue,
  sequelize,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const queries = require('./queries');

function assertDraft(tournament) {
  if (tournament.status !== 'draft') {
    throw new AppError(
      409,
      'TOURNAMENT_NOT_DRAFT',
      'This operation is only allowed while the tournament is a draft',
    );
  }
}

async function addTeam(tournamentId, { team_id, seed }) {
  await sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(tournamentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    assertDraft(tournament);
    const team = await Team.findByPk(team_id, { transaction });
    if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Team not found');
    if (String(team.sport_id) !== String(tournament.sport_id)) {
      throw new AppError(
        409,
        'TEAM_SPORT_MISMATCH',
        'Team sport must match the tournament sport',
      );
    }
    try {
      await TournamentTeam.create(
        {
          tournament_id: tournamentId,
          team_id,
          sport_id: tournament.sport_id,
          seed: seed ?? null,
          group_label: null,
        },
        { transaction },
      );
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new AppError(
          409,
          'TEAM_ALREADY_IN_TOURNAMENT',
          'This team is already entered in the tournament',
        );
      }
      throw error;
    }
  });
  return queries.getById(tournamentId, 'admin');
}

async function removeTeam(tournamentId, teamId) {
  await sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(tournamentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    assertDraft(tournament);
    const removed = await TournamentTeam.destroy({
      where: { tournament_id: tournamentId, team_id: teamId },
      transaction,
    });
    if (!removed)
      throw new AppError(
        404,
        'TOURNAMENT_TEAM_NOT_FOUND',
        'Team is not entered in this tournament',
      );
  });
}

async function replaceVenues(tournamentId, venueIds) {
  await sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(tournamentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    if (!['draft', 'published'].includes(tournament.status)) {
      throw new AppError(
        409,
        'TOURNAMENT_VENUES_LOCKED',
        'Venues can only be replaced while draft or published',
      );
    }
    const venues = await Venue.findAll({
      where: { id: venueIds },
      transaction,
    });
    if (venues.length !== venueIds.length)
      throw new AppError(
        404,
        'VENUE_NOT_FOUND',
        'One or more venues were not found',
      );
    await TournamentVenue.destroy({
      where: { tournament_id: tournamentId },
      transaction,
    });
    if (venueIds.length) {
      await TournamentVenue.bulkCreate(
        venueIds.map((venue_id) => ({ tournament_id: tournamentId, venue_id })),
        { transaction },
      );
    }
  });
  return queries.getById(tournamentId, 'admin');
}

module.exports = { addTeam, removeTeam, replaceVenues };
