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
  Player,
  Sport,
  Team,
  TeamMember,
} = require('../../db/models');
const teamIds = new Set();
const userIds = new Set();
const sportIds = new Set();
let app;

async function beforeEachTest() {
  await sequelize.authenticate();
  app = createApp();
}
async function afterEachTest() {
  if (teamIds.size) await Team.destroy({ where: { id: [...teamIds] } });
  if (userIds.size) {
    await Player.destroy({ where: { user_id: [...userIds] } });
    await User.destroy({ where: { id: [...userIds] } });
  }
  if (sportIds.size) await Sport.destroy({ where: { id: [...sportIds] } });
  teamIds.clear();
  userIds.clear();
  sportIds.clear();
}
async function afterAllTests() {
  await sequelize.close();
}

const randomEmail = () =>
  `t104-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
const auth = (user) => ({
  Authorization: `Bearer ${jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '1h', issuer: 'sports-portal', audience: 'sports-portal' })}`,
});

async function makeUser(role = 'player', status = 'active', profile = true) {
  const user = await User.create({
    name: `T104 ${role}`,
    email: randomEmail(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role,
    status,
  });
  userIds.add(user.id);
  if (profile && role === 'player')
    await Player.create({
      user_id: user.id,
      enrollment_no: `EN-${user.id}`,
      department: 'Computing',
      year: 2,
      phone: '9876543210',
    });
  return user;
}

async function makeSport(name) {
  const sport = await Sport.create({
    name,
    scoring_type: 'football',
    description: 'Test sport',
    active: true,
  });
  sportIds.add(sport.id);
  return sport;
}

async function createTeam(user, values) {
  const response = await require('supertest')(app)
    .post('/api/v1/teams')
    .set(auth(user))
    .send(values);
  if (response.body.team) teamIds.add(response.body.team.id);
  return response;
}

module.exports = {
  app: () => app,
  beforeEachTest,
  afterEachTest,
  afterAllTests,
  auth,
  createTeam,
  makeSport,
  makeUser,
  sequelize,
  Player,
  Team,
  TeamMember,
};
