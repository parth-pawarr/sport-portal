const request = require('supertest');
const setup = require('./testSetup');

async function createTournament(user, sport, body = {}) {
  const response = await request(setup.app())
    .post('/api/v1/tournaments')
    .set(setup.auth(user))
    .send({
      name: `T106 Cup ${Date.now()} ${Math.random()}`,
      sport_id: sport.id,
      format: 'round_robin',
      start_date: '2027-01-10',
      end_date: '2027-01-12',
      ...body,
    });
  if (response.body.tournament)
    setup.tournamentIds.add(response.body.tournament.id);
  return response;
}

module.exports = { createTournament };
