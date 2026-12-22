'use strict';

module.exports = {
  async up(queryInterface, S) {
    await queryInterface.createTable('audit_log', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: S.BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      action: { type: S.STRING(80), allowNull: false },
      entity: { type: S.STRING(80), allowNull: false },
      entity_id: { type: S.BIGINT.UNSIGNED, allowNull: false },
      old_value: S.JSON,
      new_value: S.JSON,
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('audit_log');
  },
};
