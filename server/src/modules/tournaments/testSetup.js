const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.DB_NAME ??= 'sports_portal';
process.env.DB_USER ??= 'sports_portal';
process.env.DB_PASSWORD ??= 'sports_portal';
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3306';
process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ??= 'true';
const { createApp } = require('../../app');
const {
  sequelize,
  User,
  Sport,
  Team,
  Venue,
  Tournament,
} = require('../../db/models');
const tournamentIds = new Set();
const teamIds = new Set();
const venueIds = new Set();
const userIds = new Set();
const sportIds = new Set();
let app;

async function beforeEachTest() {
  await sequelize.authenticate();
  app = createApp();
}
async function afterEachTest() {
  if (tournamentIds.size)
    await Tournament.destroy({ where: { id: [...tournamentIds] } });
  if (teamIds.size) await Team.destroy({ where: { id: [...teamIds] } });
  if (venueIds.size) await Venue.destroy({ where: { id: [...venueIds] } });
  if (userIds.size) await User.destroy({ where: { id: [...userIds] } });
  if (sportIds.size) await Sport.destroy({ where: { id: [...sportIds] } });
  tournamentIds.clear();
  teamIds.clear();
  venueIds.clear();
  userIds.clear();
  sportIds.clear();
}
async function afterAllTests() {
  await sequelize.close();
}

const auth = (user) => ({
  Authorization: `Bearer ${jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '1h', issuer: 'sports-portal', audience: 'sports-portal' })}`,
});
const randomEmail = () =>
  `t106-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;

async function makeUser(role = 'admin') {
  const user = await User.create({
    name: `T106 ${role}`,
    email: randomEmail(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role,
    status: 'active',
  });
  userIds.add(user.id);
  return user;
}
async function makeSport(scoring_type = 'football') {
  const sport = await Sport.create({
    name: `T106 ${scoring_type} ${Date.now()} ${Math.random()}`,
    scoring_type,
    description: 'Test sport',
    active: true,
  });
  sportIds.add(sport.id);
  return sport;
}
async function makeTeam(
  sport_id,
  name = `T106 Team ${Date.now()} ${Math.random()}`,
) {
  const team = await Team.create({ name, sport_id });
  teamIds.add(team.id);
  return team;
}
async function makeVenue(name = `T106 Venue ${Date.now()} ${Math.random()}`) {
  const venue = await Venue.create({
    name,
    type: 'ground',
    location: 'Campus',
    notes: null,
  });
  venueIds.add(venue.id);
  return venue;
}

module.exports = {
  app: () => app,
  auth,
  beforeEachTest,
  afterEachTest,
  afterAllTests,
  makeUser,
  makeSport,
  makeTeam,
  makeVenue,
  tournamentIds,
};
