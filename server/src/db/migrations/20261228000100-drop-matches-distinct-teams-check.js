'use strict';

module.exports = {
  async up(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS constraint_count
       FROM information_schema.table_constraints
       WHERE table_schema = DATABASE()
         AND table_name = 'matches'
         AND constraint_name = 'matches_distinct_teams'`,
    );
    if (Number(rows[0].constraint_count) > 0) {
      await queryInterface.sequelize.query(
        'ALTER TABLE `matches` DROP CHECK `matches_distinct_teams`',
      );
    }
  },

  async down() {},
};
