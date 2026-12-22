const { DataTypes: T } = require('sequelize');

function defineAuditLog(sequelize) {
  return sequelize.define(
    'AuditLog',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      action: { type: T.STRING(80), allowNull: false },
      entity: { type: T.STRING(80), allowNull: false },
      entity_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      old_value: T.JSON,
      new_value: T.JSON,
    },
    { tableName: 'audit_log', timestamps: true, underscored: true },
  );
}

module.exports = { defineAuditLog };
