const setup = require('../tournaments/testSetup');
const { Match, Tournament, AuditLog } = require('../../db/models');

const matchIds = new Set();

async function createMatch(user, sportType = 'football', options = {}) {
  const sport = await setup.makeSport(sportType);
  const tournament = await Tournament.create({
    name: `Match ${Date.now()} ${Math.random()}`,
    sport_id: sport.id,
    format: 'knockout',
    start_date: '2027-01-01',
    end_date: '2027-01-03',
    rules: options.rules ?? {},
    status: options.tournamentStatus ?? 'published',
    created_by: user.id,
  });
  setup.tournamentIds.add(tournament.id);
  const home = await setup.makeTeam(sport.id);
  const away = await setup.makeTeam(sport.id);
  const match = await Match.create({
    tournament_id: tournament.id,
    stage: 'knockout',
    round: 1,
    match_no: 1,
    team_a_id: options.unknown ? null : home.id,
    team_b_id: away.id,
    status: 'scheduled',
    is_bye: Boolean(options.bye),
  });
  matchIds.add(match.id);
  return { match, home, away, tournament };
}

async function cleanupMatches() {
  const ids = [...matchIds];
  if (ids.length) {
    await AuditLog.destroy({ where: { entity: 'match', entity_id: ids } });
    await Match.destroy({ where: { id: ids } });
    matchIds.clear();
  }
  await setup.afterEachTest();
}

module.exports = {
  ...setup,
  cleanupMatches,
  createMatch,
};
