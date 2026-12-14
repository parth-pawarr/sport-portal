const { DataTypes } = require('sequelize');

function defineSport(sequelize) {
  return sequelize.define(
    'Sport',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: 'sports_name_unique',
      },
      scoring_type: {
        type: DataTypes.ENUM('cricket', 'football', 'volleyball', 'kabaddi'),
        allowNull: false,
      },
      description: { type: DataTypes.STRING(500), allowNull: true },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'sports', timestamps: true, underscored: true },
  );
}

module.exports = { defineSport };
