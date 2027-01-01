'use strict';

module.exports = {
  async up(queryInterface, S) {
    const fk = (model) => ({
      type: S.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model, key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
    await queryInterface.createTable('standings', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      tournament_id: fk('tournaments'),
      team_id: fk('teams'),
      played: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      won: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      drawn: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      lost: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      points: { type: S.INTEGER, allowNull: false, defaultValue: 0 },
      score_for: { type: S.INTEGER, allowNull: false, defaultValue: 0 },
      score_against: { type: S.INTEGER, allowNull: false, defaultValue: 0 },
      rank: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await queryInterface.addIndex('standings', ['tournament_id', 'team_id'], {
      unique: true,
      name: 'standings_tournament_team_unique',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('standings');
  },
};
