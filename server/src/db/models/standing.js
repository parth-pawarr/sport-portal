const { DataTypes: T } = require('sequelize');

function defineStanding(sequelize) {
  return sequelize.define(
    'Standing',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      tournament_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      team_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      played: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      won: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      drawn: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      lost: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      points: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
      score_for: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
      score_against: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
      rank: { type: T.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    },
    { tableName: 'standings', timestamps: true, underscored: true },
  );
}

module.exports = { defineStanding };
