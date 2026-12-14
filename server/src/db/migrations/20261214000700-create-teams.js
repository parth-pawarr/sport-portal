'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('teams', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(100), allowNull: false },
      sport_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'sports', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      captain_player_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'players', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('teams', ['name', 'sport_id'], {
      unique: true,
      name: 'teams_name_sport_unique',
    });
    await queryInterface.addIndex('teams', ['id', 'sport_id'], {
      unique: true,
      name: 'teams_id_sport_unique',
    });
    await queryInterface.createTable('team_members', {
      team_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
      },
      player_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        references: { model: 'players', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      sport_id: { type: Sequelize.BIGINT.UNSIGNED, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('team_members', ['player_id', 'sport_id'], {
      unique: true,
      name: 'team_members_player_sport_unique',
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE `team_members` ADD CONSTRAINT `team_members_team_sport_fk` FOREIGN KEY (`team_id`, `sport_id`) REFERENCES `teams` (`id`, `sport_id`) ON UPDATE CASCADE ON DELETE CASCADE',
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('team_members');
    await queryInterface.dropTable('teams');
  },
};
