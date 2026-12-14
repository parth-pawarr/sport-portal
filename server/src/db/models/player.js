const { DataTypes } = require('sequelize');

function definePlayer(sequelize) {
  return sequelize.define(
    'Player',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        unique: 'players_user_id_unique',
      },
      enrollment_no: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: 'players_enrollment_no_unique',
      },
      department: { type: DataTypes.STRING(100), allowNull: false },
      year: { type: DataTypes.INTEGER, allowNull: false },
      phone: { type: DataTypes.STRING(16), allowNull: false },
    },
    { tableName: 'players', timestamps: true, underscored: true },
  );
}

module.exports = { definePlayer };
