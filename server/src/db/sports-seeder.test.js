import { afterAll, beforeEach, describe, expect, it } from 'vitest';

process.env.DB_NAME ??= 'sports_portal';
process.env.DB_USER ??= 'sports_portal';
process.env.DB_PASSWORD ??= 'sports_portal';
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3306';
process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ??= 'true';
const seeder = require('./seeders/20261214000400-seed-sports');
const { sequelize, Sport } = require('./models');

describe('sports seeder', () => {
  beforeEach(async () => sequelize.authenticate());
  afterAll(async () => sequelize.close());

  it('can run twice without duplicate canonical categories', async () => {
    await seeder.up();
    await seeder.up();
    for (const item of seeder.canonicalSports) {
      expect(await Sport.count({ where: { name: item.name } })).toBe(1);
    }
  });
});
