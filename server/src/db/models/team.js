const { DataTypes } = require('sequelize');

function defineTeam(sequelize) {
  return sequelize.define(
    'Team',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: { type: DataTypes.STRING(100), allowNull: false },
      sport_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      captain_player_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    },
    { tableName: 'teams', timestamps: true, underscored: true },
  );
}

module.exports = { defineTeam };
