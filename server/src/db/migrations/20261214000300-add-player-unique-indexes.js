'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex('players', ['user_id'], {
      unique: true,
      name: 'players_user_id_unique',
    });
    await queryInterface.addIndex('players', ['enrollment_no'], {
      unique: true,
      name: 'players_enrollment_no_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('players', 'players_enrollment_no_unique');
    await queryInterface.removeIndex('players', 'players_user_id_unique');
  },
};
