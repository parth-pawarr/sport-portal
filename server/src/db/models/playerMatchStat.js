const { DataTypes: T } = require('sequelize');

function definePlayerMatchStat(sequelize) {
  return sequelize.define(
    'PlayerMatchStat',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      match_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      player_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      stats: { type: T.JSON, allowNull: false },
    },
    { tableName: 'player_match_stats', timestamps: true, underscored: true },
  );
}

module.exports = { definePlayerMatchStat };
