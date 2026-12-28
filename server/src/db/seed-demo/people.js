const bcrypt = require('bcrypt');
const { Player, PlayerSport, Sport, User } = require('../models');
const { canonicalSports } = require('../seeders/20261214000400-seed-sports');
const { SPORTS } = require('./names');

const DEMO_USERS = [
  { email: 'seed.admin@seed.example', name: 'Seed Admin', role: 'admin' },
  {
    email: 'seed.coordinator@seed.example',
    name: 'Seed Coordinator',
    role: 'coordinator',
  },
  { email: 'seed.player@seed.example', name: 'Seed Player', role: 'player' },
];

async function ensureSports(transaction) {
  const counts = { created: 0, skipped: 0 };
  const map = {};
  for (const values of canonicalSports) {
    const [sport, created] = await Sport.findOrCreate({
      where: { name: values.name },
      defaults: { ...values, description: null, active: true },
      transaction,
    });
    if (sport.scoring_type !== values.scoring_type)
      throw new Error(
        `Existing sport ${values.name} has the wrong scoring type`,
      );
    map[values.scoring_type] = sport;
    counts[created ? 'created' : 'skipped']++;
  }
  return { map, counts };
}

async function ensureUsers(plan, password, transaction, protectedAdminEmail) {
  const userRows = [
    ...DEMO_USERS,
    ...plan.players.map((player) => ({
      name: player.name,
      email: player.email,
      role: 'player',
    })),
  ].map((user) => ({ ...user, status: 'active' }));
  const emails = userRows.map((user) => user.email);
  const existing = await User.findAll({
    where: { email: emails },
    transaction,
  });
  const byEmail = new Map(existing.map((user) => [user.email, user]));
  for (const row of userRows) {
    const found = byEmail.get(row.email);
    if (row.email === protectedAdminEmail)
      throw new Error(
        'Seed demo account email matches DEMO_ADMIN_EMAIL; refusing to touch the real admin',
      );
    if (found && found.role !== row.role)
      throw new Error(
        `Seed email ${row.email} already belongs to role ${found.role}`,
      );
  }
  const missing = userRows.filter((user) => !byEmail.has(user.email));
  const passwordHash = await bcrypt.hash(password, 12);
  if (missing.length)
    await User.bulkCreate(
      missing.map((user) => ({ ...user, password_hash: passwordHash })),
      { transaction },
    );
  const users = await User.findAll({ where: { email: emails }, transaction });
  return {
    users: new Map(users.map((user) => [user.email, user])),
    created: missing.length,
    skipped: userRows.length - missing.length,
  };
}

async function ensureProfiles(plan, users, transaction) {
  const profileRows = plan.players.map((player) => ({
    user_id: users.get(player.email).id,
    enrollment_no: player.enrollment_no,
    department: player.department,
    year: player.year,
    phone: player.phone,
  }));
  const demo = users.get('seed.player@seed.example');
  const demoProfile = {
    user_id: demo.id,
    enrollment_no: 'SEED-DEMO-PLAYER',
    department: 'Mechanical',
    year: 2,
    phone: '+19995559999',
  };
  const allRows = [...profileRows, demoProfile];
  const userIds = allRows.map((row) => row.user_id);
  const existing = await Player.findAll({
    where: { user_id: userIds },
    transaction,
  });
  const existingIds = new Set(existing.map((player) => String(player.user_id)));
  const missing = allRows.filter(
    (row) => !existingIds.has(String(row.user_id)),
  );
  if (missing.length) await Player.bulkCreate(missing, { transaction });
  const profiles = await Player.findAll({
    where: { user_id: userIds },
    transaction,
  });
  const playerByUser = new Map(
    profiles.map((player) => [String(player.user_id), player]),
  );
  const playerByEmail = new Map(
    plan.players.map((player) => [
      player.email,
      playerByUser.get(String(users.get(player.email).id)),
    ]),
  );
  const byDeptSport = new Map();
  for (const [key, players] of plan.byDeptSport)
    byDeptSport.set(
      key,
      players.map((row) => playerByEmail.get(row.email)),
    );
  const demoSports = SPORTS.slice(0, 2);
  const entries = [
    ...plan.players.flatMap((player) =>
      player.sports.map((type) => ({
        player_id: playerByEmail.get(player.email).id,
        sport_id: null,
        scoring_type: type,
      })),
    ),
    ...demoSports.map((type) => ({
      player_id: playerByUser.get(String(demo.id)).id,
      sport_id: null,
      scoring_type: type,
    })),
  ];
  return {
    profiles: playerByEmail,
    byDeptSport,
    entries,
    created: missing.length,
    skipped: allRows.length - missing.length,
  };
}

async function ensurePlayerSports(entries, sportMap, transaction) {
  const rows = entries.map(({ player_id, scoring_type }) => ({
    player_id,
    sport_id: sportMap[scoring_type].id,
  }));
  const playerIds = [...new Set(rows.map((row) => row.player_id))];
  const existing = await PlayerSport.findAll({
    where: { player_id: playerIds },
    transaction,
  });
  const pairs = new Set(
    existing.map((row) => `${row.player_id}:${row.sport_id}`),
  );
  const missing = rows.filter(
    (row) => !pairs.has(`${row.player_id}:${row.sport_id}`),
  );
  if (missing.length) await PlayerSport.bulkCreate(missing, { transaction });
  return { created: missing.length, skipped: rows.length - missing.length };
}

module.exports = {
  DEMO_USERS,
  ensurePlayerSports,
  ensureProfiles,
  ensureSports,
  ensureUsers,
};
