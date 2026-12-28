'use strict';

module.exports = {
  async up(queryInterface, S) {
    const existingTables = await queryInterface.showAllTables();
    const matchesExist = existingTables.some(
      (table) =>
        String(
          typeof table === 'string' ? table : table.tableName,
        ).toLowerCase() === 'matches',
    );
    if (matchesExist) return;
    const fk = (model, allowNull = true, onDelete = 'RESTRICT') => ({
      type: S.BIGINT.UNSIGNED,
      allowNull,
      references: { model, key: 'id' },
      onUpdate: 'CASCADE',
      onDelete,
    });
    await queryInterface.createTable('matches', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      tournament_id: fk('tournaments', false, 'CASCADE'),
      stage: {
        type: S.ENUM('group', 'knockout', 'round_robin'),
        allowNull: false,
      },
      round: { type: S.INTEGER.UNSIGNED, allowNull: false },
      group_label: S.STRING(10),
      match_no: { type: S.INTEGER.UNSIGNED, allowNull: false },
      team_a_id: fk('teams'),
      team_b_id: fk('teams'),
      home_source: S.TEXT,
      away_source: S.TEXT,
      next_match_id: S.BIGINT.UNSIGNED,
      next_slot: S.ENUM('home', 'away'),
      venue_id: fk('venues'),
      scheduled_at: S.DATE,
      status: {
        type: S.ENUM(
          'scheduled',
          'live',
          'completed',
          'walkover',
          'abandoned',
          'cancelled',
        ),
        allowNull: false,
        defaultValue: 'scheduled',
      },
      score_a: S.INTEGER,
      score_b: S.INTEGER,
      detail: S.JSON,
      winner_team_id: fk('teams'),
      result_type: S.ENUM('win', 'draw', 'tie', 'no_result', 'walkover'),
      is_bye: { type: S.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('matches', {
      fields: ['next_match_id'],
      type: 'foreign key',
      name: 'matches_next_fk',
      references: { table: 'matches', field: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addIndex('matches', ['tournament_id', 'match_no'], {
      unique: true,
      name: 'matches_number_unique',
    });
    await queryInterface.addIndex('matches', ['tournament_id', 'round'], {
      name: 'matches_round_index',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('matches');
  },
};
