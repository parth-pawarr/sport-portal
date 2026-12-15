const { DataTypes } = require('sequelize');

function defineTeamMember(sequelize) {
  return sequelize.define(
    'TeamMember',
    {
      team_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      player_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        allowNull: false,
      },
      sport_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    },
    { tableName: 'team_members', timestamps: true, underscored: true },
  );
}

module.exports = { defineTeamMember };
