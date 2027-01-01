const { DataTypes: T } = require('sequelize');

function defineEmailLog(sequelize) {
  return sequelize.define(
    'EmailLog',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: T.BIGINT.UNSIGNED, allowNull: true },
      to_email: { type: T.STRING(255), allowNull: false },
      subject: { type: T.STRING(200), allowNull: false },
      status: { type: T.ENUM('sent', 'skipped', 'failed'), allowNull: false },
      error: { type: T.TEXT, allowNull: true },
    },
    { tableName: 'email_log', timestamps: true, underscored: true },
  );
}

module.exports = { defineEmailLog };
