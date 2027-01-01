const { DataTypes: T } = require('sequelize');

function defineMatch(sequelize) {
  const id = () => ({ type: T.BIGINT.UNSIGNED, allowNull: true });
  return sequelize.define(
    'Match',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      tournament_id: { ...id(), allowNull: false },
      stage: {
        type: T.ENUM('group', 'knockout', 'round_robin'),
        allowNull: false,
      },
      round: { type: T.INTEGER.UNSIGNED, allowNull: false },
      group_label: T.STRING(10),
      match_no: { type: T.INTEGER.UNSIGNED, allowNull: false },
      team_a_id: id(),
      team_b_id: id(),
      home_source: T.TEXT,
      away_source: T.TEXT,
      next_match_id: id(),
      next_slot: T.ENUM('home', 'away'),
      venue_id: id(),
      scheduled_at: T.DATE,
      status: {
        type: T.ENUM(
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
      score_a: T.INTEGER,
      score_b: T.INTEGER,
      detail: T.JSON,
      score_detail: T.JSON,
      decided_by: T.ENUM(
        'regular',
        'penalties',
        'super_over',
        'golden_raid',
        'walkover',
      ),
      started_at: T.DATE,
      ended_at: T.DATE,
      status_reason: T.TEXT,
      version: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      updated_by: id(),
      winner_team_id: id(),
      result_type: T.ENUM('win', 'draw', 'tie', 'no_result', 'walkover'),
      is_bye: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: 'matches', timestamps: true, underscored: true },
  );
}

module.exports = { defineMatch };
