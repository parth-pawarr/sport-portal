const { Op } = require('sequelize');
const { Tournament, TournamentTeam, TournamentVenue } = require('../models');
const { getRuleDefaults } = require('../../modules/tournaments/defaults');

const SPECS = [
  ['Football Knockout 5', 'football', 'knockout', 5, 'published'],
  ['Football Knockout 8', 'football', 'knockout', 8, 'published'],
  ['Football Knockout 13', 'football', 'knockout', 13, 'published'],
  ['Cricket Round Robin 5', 'cricket', 'round_robin', 5, 'published'],
  ['Volleyball Round Robin 6', 'volleyball', 'round_robin', 6, 'published'],
  ['Football Groups 9', 'football', 'groups_knockout', 9, 'published'],
  ['Football Groups 12', 'football', 'groups_knockout', 12, 'published'],
  ['Kabaddi Knockout 4', 'kabaddi', 'knockout', 4, 'published'],
  ['Draft Tournament', 'football', 'knockout', 6, 'draft'],
  ['Too Few Teams', 'football', 'knockout', 1, 'published'],
];
const SEED_NAMES = SPECS.map(([name]) => `SEED ${name}`);

function dateAfter(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

async function createTournaments(
  { admin, teams, sportMap, venues },
  transaction,
) {
  const counts = { created: 0, skipped: 0 };
  const teamCounts = { created: 0, skipped: 0 };
  const venueCounts = { created: 0, skipped: 0 };
  const results = [];
  const skipped = [];
  for (const [
    index,
    [suffix, type, format, teamCount, status],
  ] of SPECS.entries()) {
    const name = `SEED ${suffix}`;
    const eligible = teams[type] ?? [];
    if (eligible.length < teamCount) {
      counts.skipped++;
      skipped.push(
        `${name}: needs ${teamCount} teams, found ${eligible.length}`,
      );
      continue;
    }
    let tournament = await Tournament.findOne({ where: { name }, transaction });
    let created = false;
    if (tournament && String(tournament.created_by) !== String(admin.id)) {
      counts.skipped++;
      skipped.push(
        `${name}: a non-demo tournament with this name already exists`,
      );
      continue;
    }
    if (!tournament) {
      tournament = await Tournament.create(
        {
          name,
          sport_id: sportMap[type].id,
          format,
          start_date: dateAfter(14 + index),
          end_date: dateAfter(17 + index),
          rules: getRuleDefaults(type),
          status,
          created_by: admin.id,
        },
        { transaction },
      );
      created = true;
    }
    const selected = eligible.slice(0, teamCount);
    const existingTeams = await TournamentTeam.findAll({
      where: { tournament_id: tournament.id },
      transaction,
    });
    const teamIds = new Set(existingTeams.map((row) => String(row.team_id)));
    const missingTeams = selected.filter(
      (row) => !teamIds.has(String(row.team.id)),
    );
    if (missingTeams.length)
      await TournamentTeam.bulkCreate(
        missingTeams.map((row, seed) => ({
          tournament_id: tournament.id,
          team_id: row.team.id,
          sport_id: sportMap[type].id,
          seed: existingTeams.length + seed + 1,
          group_label: null,
        })),
        { transaction },
      );
    teamCounts.created += missingTeams.length;
    teamCounts.skipped += selected.length - missingTeams.length;
    const venueLinks = await TournamentVenue.findAll({
      where: { tournament_id: tournament.id },
      transaction,
    });
    const venueIds = new Set(venueLinks.map((row) => String(row.venue_id)));
    const missingVenues = venues.filter(
      (venue) => !venueIds.has(String(venue.id)),
    );
    if (missingVenues.length)
      await TournamentVenue.bulkCreate(
        missingVenues.map((venue) => ({
          tournament_id: tournament.id,
          venue_id: venue.id,
        })),
        { transaction },
      );
    venueCounts.created += missingVenues.length;
    venueCounts.skipped += venues.length - missingVenues.length;
    counts[created ? 'created' : 'skipped']++;
    const registeredTeams = await TournamentTeam.count({
      where: { tournament_id: tournament.id },
      transaction,
    });
    results.push({ tournament, teamCount: registeredTeams, status });
  }
  return { counts, results, skipped, teamCounts, venueCounts };
}

async function findSeedTournaments(adminId, transaction) {
  return Tournament.findAll({
    where: { name: { [Op.in]: SEED_NAMES }, created_by: adminId },
    transaction,
  });
}

module.exports = { SPECS, SEED_NAMES, createTournaments, findSeedTournaments };
