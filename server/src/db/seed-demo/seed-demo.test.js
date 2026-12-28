import { afterAll, describe, expect, it, vi } from 'vitest';
import { Op } from 'sequelize';
const {
  sequelize,
  Match,
  Sport,
  Team,
  TeamMember,
  Tournament,
  TournamentTeam,
  User,
  Venue,
} = require('../models');
const { assertSafeTarget, parseArgs } = require('./config');
const { generatePlayerPlan } = require('./names');
const { resetSeedDemo } = require('./reset');
const { seedDemo } = require('./seed');
const {
  knockout: generateKnockout,
} = require('../../modules/fixtures/generators/knockout');
const { toRows } = require('../../modules/fixtures/descriptors');

const plan = (seed) =>
  generatePlayerPlan({
    departments: ['Mechanical', 'Computer'],
    playersPerDept: 12,
    seed,
    extraTeams: 0,
  });

describe('development demo seed', () => {
  it('generates deterministic names and sports for the same seed', () => {
    expect(plan(1234).players).toEqual(plan(1234).players);
    expect(plan(1234).players).not.toEqual(plan(1235).players);
  });

  it('refuses production and non-local targets and recognizes missing confirmation', async () => {
    const options = parseArgs(['create']).options;
    expect(() =>
      assertSafeTarget(
        { NODE_ENV: 'production', DB_HOST: 'localhost' },
        options,
      ),
    ).toThrow(/production/);
    expect(() =>
      assertSafeTarget({ NODE_ENV: 'test', DB_HOST: 'db.remote' }, options),
    ).toThrow(/not local/);
    expect(() =>
      assertSafeTarget(
        { NODE_ENV: 'test', DB_HOST: 'db.remote' },
        { ...options, allowRemote: true },
      ),
    ).not.toThrow();
    const transaction = vi.spyOn(sequelize, 'transaction');
    const { main } = require('./cli');
    const output = vi.spyOn(console, 'log').mockImplementation(() => {});
    await main(['create'], {
      NODE_ENV: 'test',
      DB_HOST: 'localhost',
      DB_NAME: 'sports_portal_test',
    });
    expect(transaction).not.toHaveBeenCalled();
    output.mockRestore();
    transaction.mockRestore();
  });

  it('is idempotent and resets only seeded rows, including matches, in a transaction', async () => {
    await sequelize.authenticate();
    const transaction = await sequelize.transaction();
    try {
      const manual = await User.create(
        {
          name: 'Untouched seed test user',
          email: `untouched-${Date.now()}@example.test`,
          password_hash: 'not-used',
          role: 'viewer',
          status: 'active',
        },
        { transaction },
      );
      const options = {
        departments: ['Mechanical', 'Computer', 'Civil', 'Electrical', 'E&TC'],
        playersPerDept: 12,
        seed: 70221,
        extraTeams: 0,
      };
      const first = await seedDemo(
        options,
        { SEED_DEMO_PASSWORD: 'SeedTestPassword123!' },
        transaction,
      );
      const before = {
        users: await User.count({
          where: { email: { [Op.like]: '%@seed.example' } },
          transaction,
        }),
        teams: await Team.count({
          where: { name: { [Op.like]: 'SEED %' } },
          transaction,
        }),
        venues: await Venue.count({
          where: { name: { [Op.like]: 'SEED %' } },
          transaction,
        }),
      };
      const second = await seedDemo(
        options,
        { SEED_DEMO_PASSWORD: 'SeedTestPassword123!' },
        transaction,
      );
      const after = {
        users: await User.count({
          where: { email: { [Op.like]: '%@seed.example' } },
          transaction,
        }),
        teams: await Team.count({
          where: { name: { [Op.like]: 'SEED %' } },
          transaction,
        }),
        venues: await Venue.count({
          where: { name: { [Op.like]: 'SEED %' } },
          transaction,
        }),
      };
      expect(after).toEqual(before);
      expect(second.counts.users.created).toBe(0);
      expect(
        first.tournaments.some(
          (row) => row.tournament.name === 'SEED Football Knockout 5',
        ),
      ).toBe(true);
      const knockout = first.tournaments.find(
        (row) => row.tournament.name === 'SEED Football Knockout 5',
      ).tournament;
      const seededTeamIds = (
        await Team.findAll({
          where: { name: { [Op.like]: 'SEED %' } },
          transaction,
        })
      ).map((row) => row.id);
      const entries = await TournamentTeam.findAll({
        where: { tournament_id: knockout.id },
        transaction,
      });
      const descriptors = generateKnockout(
        entries.map((entry) => entry.team_id),
      );
      await Match.bulkCreate(toRows(descriptors, knockout.id), { transaction });
      const reset = await resetSeedDemo(transaction);
      expect(reset.deleted.matches).toBeGreaterThan(0);
      expect(
        await Tournament.count({ where: { id: knockout.id }, transaction }),
      ).toBe(0);
      expect(
        await User.count({
          where: { email: { [Op.like]: '%@seed.example' } },
          transaction,
        }),
      ).toBe(0);
      expect(await User.count({ where: { id: manual.id }, transaction })).toBe(
        1,
      );
      expect(await Sport.count({ transaction })).toBeGreaterThan(0);
      expect(
        await TeamMember.count({
          where: { team_id: seededTeamIds },
          transaction,
        }),
      ).toBe(0);
    } finally {
      await transaction.rollback();
    }
  });
});

afterAll(async () => sequelize.close());
