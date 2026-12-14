'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tournaments', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      sport_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'sports', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      format: {
        type: Sequelize.ENUM('knockout', 'round_robin', 'groups_knockout'),
        allowNull: false,
      },
      start_date: { type: Sequelize.DATEONLY, allowNull: false },
      end_date: { type: Sequelize.DATEONLY, allowNull: false },
      rules: { type: Sequelize.JSON, allowNull: false },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'ongoing', 'completed'),
        allowNull: false,
        defaultValue: 'draft',
      },
      created_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('tournaments', ['id', 'sport_id'], {
      unique: true,
      name: 'tournaments_id_sport_unique',
    });
    await queryInterface.addIndex(
      'tournaments',
      ['status', 'sport_id', 'format'],
      {
        name: 'tournaments_filters_index',
      },
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE `tournaments` ADD CONSTRAINT `tournaments_dates_check` CHECK (`end_date` >= `start_date`)',
    );

    await queryInterface.createTable('tournament_teams', {
      tournament_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
      },
      team_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
      },
      sport_id: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      seed: { type: Sequelize.INTEGER.UNSIGNED, allowNull: true },
      group_label: { type: Sequelize.STRING(10), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE `tournament_teams` ADD CONSTRAINT `tournament_teams_tournament_sport_fk` FOREIGN KEY (`tournament_id`, `sport_id`) REFERENCES `tournaments` (`id`, `sport_id`) ON UPDATE CASCADE ON DELETE CASCADE',
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE `tournament_teams` ADD CONSTRAINT `tournament_teams_team_sport_fk` FOREIGN KEY (`team_id`, `sport_id`) REFERENCES `teams` (`id`, `sport_id`) ON UPDATE CASCADE ON DELETE RESTRICT',
    );

    await queryInterface.createTable('tournament_venues', {
      tournament_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        references: { model: 'tournaments', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      venue_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        references: { model: 'venues', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('tournament_venues');
    await queryInterface.dropTable('tournament_teams');
    await queryInterface.dropTable('tournaments');
  },
};
