const { DataTypes: T } = require('sequelize');

function defineAchievement(sequelize) {
  return sequelize.define(
    'Achievement',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      player_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      tournament_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      title: { type: T.STRING(150), allowNull: false },
      awarded_at: { type: T.DATE, allowNull: false },
    },
    { tableName: 'achievements', timestamps: true, underscored: true },
  );
}

module.exports = { defineAchievement };
