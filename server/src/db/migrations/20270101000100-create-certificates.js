'use strict';

module.exports = {
  async up(queryInterface, S) {
    const fk = (model, onDelete = 'CASCADE') => ({
      type: S.BIGINT.UNSIGNED,
      allowNull: false,
      references: { model, key: 'id' },
      onUpdate: 'CASCADE',
      onDelete,
    });
    await queryInterface.createTable('certificates', {
      id: {
        type: S.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      certificate_no: {
        type: S.STRING(60),
        allowNull: false,
        unique: 'certificates_no_unique',
      },
      player_id: fk('players'),
      tournament_id: fk('tournaments'),
      type: {
        type: S.ENUM('participant', 'winner', 'runner_up', 'outstanding'),
        allowNull: false,
      },
      issued_by: fk('users', 'RESTRICT'),
      created_at: { type: S.DATE, allowNull: false },
      updated_at: { type: S.DATE, allowNull: false },
    });
    await queryInterface.addIndex(
      'certificates',
      ['player_id', 'tournament_id', 'type'],
      { unique: true, name: 'certificates_player_tournament_type_unique' },
    );
  },
  async down(queryInterface) {
    await queryInterface.dropTable('certificates');
  },
};
