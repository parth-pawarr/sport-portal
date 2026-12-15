const { DataTypes } = require('sequelize');

function definePlayerSport(sequelize) {
  return sequelize.define(
    'PlayerSport',
    {
      player_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      sport_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
    },
    { tableName: 'player_sports', timestamps: true, underscored: true },
  );
}

module.exports = { definePlayerSport };
