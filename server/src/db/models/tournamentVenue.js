const { DataTypes } = require('sequelize');

function defineTournamentVenue(sequelize) {
  return sequelize.define(
    'TournamentVenue',
    {
      tournament_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      venue_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
    },
    { tableName: 'tournament_venues', timestamps: true, underscored: true },
  );
}

module.exports = { defineTournamentVenue };
