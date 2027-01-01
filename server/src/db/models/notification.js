const { DataTypes: T } = require('sequelize');

function defineNotification(sequelize) {
  return sequelize.define(
    'Notification',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      announcement_id: { type: T.BIGINT.UNSIGNED, allowNull: true },
      message: { type: T.TEXT, allowNull: false },
      read_at: { type: T.DATE, allowNull: true },
    },
    { tableName: 'notifications', timestamps: true, underscored: true },
  );
}

module.exports = { defineNotification };
