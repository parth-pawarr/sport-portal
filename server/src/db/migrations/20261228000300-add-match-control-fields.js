'use strict';

module.exports = {
  async up(queryInterface, S) {
    const columns = await queryInterface.describeTable('matches');
    const additions = {
      score_detail: { type: S.JSON, allowNull: true },
      decided_by: {
        type: S.ENUM(
          'regular',
          'penalties',
          'super_over',
          'golden_raid',
          'walkover',
        ),
        allowNull: true,
      },
      started_at: { type: S.DATE, allowNull: true },
      ended_at: { type: S.DATE, allowNull: true },
      status_reason: { type: S.TEXT, allowNull: true },
      version: { type: S.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      updated_by: {
        type: S.BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
    };
    for (const [name, definition] of Object.entries(additions))
      if (!columns[name])
        await queryInterface.addColumn('matches', name, definition);
  },
  async down(queryInterface) {
    for (const name of [
      'updated_by',
      'version',
      'status_reason',
      'ended_at',
      'started_at',
      'decided_by',
      'score_detail',
    ])
      await queryInterface.removeColumn('matches', name);
  },
};
