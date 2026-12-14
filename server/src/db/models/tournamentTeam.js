const { DataTypes } = require('sequelize');

function defineTournamentTeam(sequelize) {
  return sequelize.define(
    'TournamentTeam',
    {
      tournament_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      team_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      sport_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      seed: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      group_label: { type: DataTypes.STRING(10), allowNull: true },
    },
    { tableName: 'tournament_teams', timestamps: true, underscored: true },
  );
}

module.exports = { defineTournamentTeam };
