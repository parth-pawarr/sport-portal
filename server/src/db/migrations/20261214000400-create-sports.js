'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sports', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(100), allowNull: false },
      scoring_type: {
        type: Sequelize.ENUM('cricket', 'football', 'volleyball', 'kabaddi'),
        allowNull: false,
      },
      description: { type: Sequelize.STRING(500), allowNull: true },
      active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('sports', ['name'], {
      unique: true,
      name: 'sports_name_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('sports');
  },
};
