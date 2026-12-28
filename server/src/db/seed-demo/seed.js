const { sequelize } = require('../models');
const { generatePlayerPlan } = require('./names');
const {
  ensurePlayerSports,
  ensureProfiles,
  ensureSports,
  ensureUsers,
} = require('./people');
const { createTeams } = require('./teams');
const { createTournaments } = require('./tournaments');
const { createVenues } = require('./venues');

const DEFAULT_PASSWORD = 'SeedDemo2027!';

async function seedDemo(options, env = process.env, transaction) {
  if (!transaction)
    return sequelize.transaction((trx) => seedDemo(options, env, trx));
  const plan = generatePlayerPlan(options);
  const { map: sportMap, counts: sports } = await ensureSports(transaction);
  const protectedAdminEmail = env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const people = await ensureUsers(
    plan,
    env.SEED_DEMO_PASSWORD || DEFAULT_PASSWORD,
    transaction,
    protectedAdminEmail,
  );
  const profiles = await ensureProfiles(plan, people.users, transaction);
  const playerSports = await ensurePlayerSports(
    profiles.entries,
    sportMap,
    transaction,
  );
  const teamResult = await createTeams(
    {
      departments: options.departments,
      extraTeams: options.extraTeams,
      byDeptSport: profiles.byDeptSport,
      sportMap,
    },
    transaction,
  );
  const venueResult = await createVenues(transaction);
  const tournamentResult = await createTournaments(
    {
      admin: people.users.get('seed.admin@seed.example'),
      teams: teamResult.teams,
      sportMap,
      venues: venueResult.venues,
    },
    transaction,
  );
  return {
    counts: {
      users: { created: people.created, skipped: people.skipped },
      players: { created: profiles.created, skipped: profiles.skipped },
      sports,
      player_sports: playerSports,
      teams: teamResult.counts,
      team_members: teamResult.memberCounts,
      venues: venueResult.counts,
      tournaments: tournamentResult.counts,
      tournament_teams: tournamentResult.teamCounts,
      tournament_venues: tournamentResult.venueCounts,
    },
    tournaments: tournamentResult.results,
    skipped: [...teamResult.skipped, ...tournamentResult.skipped],
    password: env.SEED_DEMO_PASSWORD ? null : DEFAULT_PASSWORD,
  };
}

module.exports = { DEFAULT_PASSWORD, seedDemo };
