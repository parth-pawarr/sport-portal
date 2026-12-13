import { describe, expect, it, vi } from 'vitest';
const seeder = require('./seeders/20261214000100-demo-admin');

describe('demo admin seeder', () => {
  it('creates one admin with a bcrypt hash from environment credentials', async () => {
    const previousEmail = process.env.DEMO_ADMIN_EMAIL;
    const previousPassword = process.env.DEMO_ADMIN_PASSWORD;
    process.env.DEMO_ADMIN_EMAIL = 'demo-admin-test@example.com';
    process.env.DEMO_ADMIN_PASSWORD = 'T101-only-test-password-9384';
    const queryInterface = {
      sequelize: { query: vi.fn().mockResolvedValue([]) },
      bulkInsert: vi.fn().mockResolvedValue(),
    };

    try {
      await seeder.up(queryInterface);
      const [table, rows] = queryInterface.bulkInsert.mock.calls[0];
      expect(table).toBe('users');
      expect(rows[0].role).toBe('admin');
      expect(rows[0].password_hash).not.toBe(process.env.DEMO_ADMIN_PASSWORD);
    } finally {
      if (previousEmail === undefined) delete process.env.DEMO_ADMIN_EMAIL;
      else process.env.DEMO_ADMIN_EMAIL = previousEmail;
      if (previousPassword === undefined) delete process.env.DEMO_ADMIN_PASSWORD;
      else process.env.DEMO_ADMIN_PASSWORD = previousPassword;
    }
  });
});
