'use strict';

module.exports = {
  async up(queryInterface, S) {
    const fk = (model, allowNull = false, onDelete = 'CASCADE') => ({
      type: S.BIGINT.UNSIGNED,
      allowNull,
      references: { model, key: 'id' },
      onUpdate: 'CASCADE',
      onDelete,
    });
    await queryInterface.createTable('announcements', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      tournament_id: fk('tournaments', true, 'SET NULL'),
      title: { type: S.STRING(150), allowNull: false },
      body: { type: S.TEXT, allowNull: false },
      created_by: fk('users', false, 'RESTRICT'),
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });

    await queryInterface.createTable('notifications', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: fk('users', false, 'CASCADE'),
      announcement_id: fk('announcements', true, 'SET NULL'),
      message: { type: S.TEXT, allowNull: false },
      read_at: { type: S.DATE, allowNull: true },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await queryInterface.addIndex('notifications', ['user_id', 'read_at'], {
      name: 'notifications_user_read_index',
    });

    await queryInterface.createTable('email_log', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: fk('users', true, 'SET NULL'),
      to_email: { type: S.STRING(255), allowNull: false },
      subject: { type: S.STRING(200), allowNull: false },
      status: {
        type: S.ENUM('sent', 'skipped', 'failed'),
        allowNull: false,
      },
      error: { type: S.TEXT, allowNull: true },
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('email_log');
    await queryInterface.dropTable('notifications');
    await queryInterface.dropTable('announcements');
  },
};
