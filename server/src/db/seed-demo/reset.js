const { Op } = require('sequelize');
const {
  AuditLog,
  Match,
  Player,
  PlayerSport,
  Team,
  TeamMember,
  Tournament,
  TournamentTeam,
  TournamentVenue,
  User,
  Venue,
} = require('../models');
const { findSeedTournaments } = require('./tournaments');
const { findSeedVenues } = require('./venues');
const {
  assertNoExternalReferences,
  assertSeedAuditOwnership,
} = require('./reset-guards');

async function discoverOwnedTeams(players, transaction) {
  if (!players.length) return [];
  const playerIds = new Set(players.map((player) => String(player.id)));
  const candidates = await Team.findAll({
    where: { name: { [Op.like]: 'SEED %' } },
    transaction,
  });
  const result = [];
  for (const team of candidates) {
    const members = await TeamMember.findAll({
      where: { team_id: team.id },
      transaction,
    });
    if (
      playerIds.has(String(team.captain_player_id)) &&
      members.length &&
      members.every((row) => playerIds.has(String(row.player_id)))
    )
      result.push(team);
  }
  return result;
}

async function resetSeedDemo(transaction, env = process.env) {
  const foundUsers = await User.findAll({
    where: { email: { [Op.like]: '%@seed.example' } },
    transaction,
  });
  const realAdminEmail = env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const users = foundUsers.filter((row) => row.email !== realAdminEmail);
  if (!users.length) return { deleted: {}, skipped: [] };
  const userIds = users.map((row) => row.id);
  const players = await Player.findAll({
    where: { user_id: userIds },
    transaction,
  });
  const admin = users.find((row) => row.email === 'seed.admin@seed.example');
  const tournaments = admin
    ? await findSeedTournaments(admin.id, transaction)
    : [];
  const teams = await discoverOwnedTeams(players, transaction);
  const venues = await findSeedVenues(transaction);
  await assertNoExternalReferences(
    { players, teams, tournaments, venues },
    transaction,
  );
  const tournamentIds = tournaments.map((row) => row.id);
  const teamIds = teams.map((row) => row.id);
  const playerIds = players.map((row) => row.id);
  const matches = tournamentIds.length
    ? await Match.findAll({
        where: { tournament_id: tournamentIds },
        transaction,
      })
    : [];
  const matchIds = matches.map((row) => row.id);
  await assertSeedAuditOwnership(userIds, tournamentIds, matchIds, transaction);
  const deleted = {
    matches: matchIds.length
      ? await Match.destroy({ where: { id: matchIds }, transaction })
      : 0,
    audit_log:
      tournamentIds.length || matchIds.length
        ? await AuditLog.destroy({
            where: {
              [Op.or]: [
                ...(tournamentIds.length
                  ? [{ entity: 'tournament', entity_id: tournamentIds }]
                  : []),
                ...(matchIds.length
                  ? [{ entity: 'match', entity_id: matchIds }]
                  : []),
              ],
            },
            transaction,
          })
        : 0,
    tournament_teams: tournamentIds.length
      ? await TournamentTeam.destroy({
          where: { tournament_id: tournamentIds },
          transaction,
        })
      : 0,
    tournament_venues: tournamentIds.length
      ? await TournamentVenue.destroy({
          where: { tournament_id: tournamentIds },
          transaction,
        })
      : 0,
    tournaments: tournamentIds.length
      ? await Tournament.destroy({ where: { id: tournamentIds }, transaction })
      : 0,
    team_members: teamIds.length
      ? await TeamMember.destroy({ where: { team_id: teamIds }, transaction })
      : 0,
    teams: teamIds.length
      ? await Team.destroy({ where: { id: teamIds }, transaction })
      : 0,
    venues: venues.length
      ? await Venue.destroy({
          where: { id: venues.map((row) => row.id) },
          transaction,
        })
      : 0,
    player_sports: playerIds.length
      ? await PlayerSport.destroy({
          where: { player_id: playerIds },
          transaction,
        })
      : 0,
    players: playerIds.length
      ? await Player.destroy({ where: { id: playerIds }, transaction })
      : 0,
    users: await User.destroy({ where: { id: userIds }, transaction }),
  };
  return { deleted, skipped: [] };
}

module.exports = { resetSeedDemo };
