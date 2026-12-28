const {
  AuditLog,
  TeamMember,
  TournamentTeam,
  TournamentVenue,
} = require('../models');

async function assertNoExternalReferences(
  { players, teams, tournaments, venues },
  transaction,
) {
  const playerIds = players.map((row) => row.id);
  const teamIds = teams.map((row) => row.id);
  const tournamentIds = new Set(tournaments.map((row) => String(row.id)));
  const venueIds = venues.map((row) => row.id);
  const outsideTeamIds = new Set(teamIds.map(String));
  const outsideTournamentTeams = teamIds.length
    ? await TournamentTeam.findAll({ where: { team_id: teamIds }, transaction })
    : [];
  if (
    outsideTournamentTeams.some(
      (row) => !tournamentIds.has(String(row.tournament_id)),
    )
  )
    throw new Error(
      'Reset stopped: a seeded team is entered in a non-seeded tournament',
    );
  const playerTeams = playerIds.length
    ? await TeamMember.findAll({ where: { player_id: playerIds }, transaction })
    : [];
  if (playerTeams.some((row) => !outsideTeamIds.has(String(row.team_id))))
    throw new Error(
      'Reset stopped: a seeded player belongs to a non-seeded team',
    );
  const outsideVenueLinks = venueIds.length
    ? await TournamentVenue.findAll({
        where: { venue_id: venueIds },
        transaction,
      })
    : [];
  if (
    outsideVenueLinks.some(
      (row) => !tournamentIds.has(String(row.tournament_id)),
    )
  )
    throw new Error(
      'Reset stopped: a seeded venue is assigned to a non-seeded tournament',
    );
}

async function assertSeedAuditOwnership(
  userIds,
  tournamentIds,
  matchIds,
  transaction,
) {
  if (!userIds.length) return;
  const logs = await AuditLog.findAll({
    where: { user_id: userIds },
    transaction,
  });
  const tournaments = new Set(tournamentIds.map(String));
  const matches = new Set(matchIds.map(String));
  const owned = (row) =>
    (row.entity === 'tournament' && tournaments.has(String(row.entity_id))) ||
    (row.entity === 'match' && matches.has(String(row.entity_id)));
  if (logs.some((row) => !owned(row)))
    throw new Error(
      'Reset stopped: a demo user has audit history outside seeded tournaments or matches',
    );
}

module.exports = { assertNoExternalReferences, assertSeedAuditOwnership };
