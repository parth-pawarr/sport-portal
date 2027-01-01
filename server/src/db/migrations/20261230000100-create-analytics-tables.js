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
    await queryInterface.createTable('player_match_stats', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      match_id: fk('matches'),
      player_id: fk('players'),
      stats: { type: S.JSON, allowNull: false },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await queryInterface.addIndex(
      'player_match_stats',
      ['match_id', 'player_id'],
      { unique: true, name: 'player_match_stats_unique' },
    );

    await queryInterface.createTable('achievements', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      player_id: fk('players'),
      tournament_id: fk('tournaments'),
      title: { type: S.STRING(150), allowNull: false },
      awarded_at: { type: S.DATE, allowNull: false },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('achievements');
    await queryInterface.dropTable('player_match_stats');
  },
};
