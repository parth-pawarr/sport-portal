const { DataTypes } = require('sequelize');

function defineTournament(sequelize) {
  return sequelize.define(
    'Tournament',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: { type: DataTypes.STRING(150), allowNull: false },
      sport_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      format: {
        type: DataTypes.ENUM('knockout', 'round_robin', 'groups_knockout'),
        allowNull: false,
      },
      start_date: { type: DataTypes.DATEONLY, allowNull: false },
      end_date: { type: DataTypes.DATEONLY, allowNull: false },
      rules: { type: DataTypes.JSON, allowNull: false },
      status: {
        type: DataTypes.ENUM('draft', 'published', 'ongoing', 'completed'),
        allowNull: false,
        defaultValue: 'draft',
      },
      created_by: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    },
    { tableName: 'tournaments', timestamps: true, underscored: true },
  );
}

module.exports = { defineTournament };
