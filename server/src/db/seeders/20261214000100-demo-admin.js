'use strict';

const bcrypt = require('bcrypt');
const { QueryTypes } = require('sequelize');

module.exports = {
  async up(queryInterface) {
    const email = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.DEMO_ADMIN_PASSWORD;
    if (!email || !password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error('Set DEMO_ADMIN_EMAIL and a 12-72 byte DEMO_ADMIN_PASSWORD before seeding');
    }

    const matches = await queryInterface.sequelize.query(
      'SELECT id, role FROM users WHERE email = :email LIMIT 1',
      { replacements: { email }, type: QueryTypes.SELECT },
    );
    if (matches.length) {
      if (matches[0].role !== 'admin') throw new Error('Demo admin email belongs to a non-admin account');
      return;
    }

    const now = new Date();
    await queryInterface.bulkInsert('users', [{
      name: 'Demo Admin',
      email,
      password_hash: await bcrypt.hash(password, 12),
      role: 'admin',
      status: 'active',
      created_at: now,
      updated_at: now,
    }]);
  },

  async down(queryInterface) {
    const email = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
    if (email) await queryInterface.bulkDelete('users', { email, role: 'admin' });
  },
};
