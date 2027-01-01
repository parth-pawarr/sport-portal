const { DataTypes: T } = require('sequelize');

function defineAnnouncement(sequelize) {
  return sequelize.define(
    'Announcement',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      tournament_id: { type: T.BIGINT.UNSIGNED, allowNull: true },
      title: { type: T.STRING(150), allowNull: false },
      body: { type: T.TEXT, allowNull: false },
      created_by: { type: T.BIGINT.UNSIGNED, allowNull: false },
    },
    { tableName: 'announcements', timestamps: true, underscored: true },
  );
}

module.exports = { defineAnnouncement };
