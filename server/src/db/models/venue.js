const { DataTypes } = require('sequelize');

function defineVenue(sequelize) {
  return sequelize.define(
    'Venue',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: 'venues_name_unique',
      },
      type: { type: DataTypes.ENUM('ground', 'court'), allowNull: false },
      location: { type: DataTypes.STRING(200), allowNull: true },
      notes: { type: DataTypes.STRING(500), allowNull: true },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'venues', timestamps: true, underscored: true },
  );
}

module.exports = { defineVenue };
