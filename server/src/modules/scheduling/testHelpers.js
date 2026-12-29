const request = require('supertest');
const setup = require('../tournaments/testSetup');
const { Match, TournamentTeam, TournamentVenue } = require('../../db/models');

async function createScheduleTournament(user, teamCount = 2) {
  const sport = await setup.makeSport();
  const response = await request(setup.app())
    .post('/api/v1/tournaments')
    .set(setup.auth(user))
    .send({
      name: `T202 ${Date.now()} ${Math.random()}`,
      sport_id: sport.id,
      format: 'round_robin',
      start_date: '2027-01-10',
      end_date: '2027-01-12',
    });
  const tournament = response.body.tournament;
  setup.tournamentIds.add(tournament.id);
  const teams = [];
  for (let index = 0; index < teamCount; index++) {
    const team = await setup.makeTeam(sport.id);
    teams.push(team);
    await TournamentTeam.create({
      tournament_id: tournament.id,
      team_id: team.id,
      sport_id: sport.id,
      seed: index + 1,
    });
  }
  const venue = await setup.makeVenue();
  await TournamentVenue.create({
    tournament_id: tournament.id,
    venue_id: venue.id,
  });
  return { tournament, teams, venue };
}

async function addMatch(tournamentId, matchNo, values = {}) {
  return Match.create({
    tournament_id: tournamentId,
    stage: 'round_robin',
    round: 1,
    match_no: matchNo,
    status: 'scheduled',
    is_bye: false,
    ...values,
  });
}

const scheduleBody = (venueId, values = {}) => ({
  start_date: '2027-01-10',
  end_date: '2027-01-10',
  daily_start_time: '10:00',
  daily_end_time: '12:00',
  venue_ids: [venueId],
  ...values,
});

module.exports = { addMatch, createScheduleTournament, scheduleBody };
