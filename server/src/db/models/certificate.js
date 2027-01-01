const { DataTypes: T } = require('sequelize');

function defineCertificate(sequelize) {
  return sequelize.define(
    'Certificate',
    {
      id: { type: T.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      certificate_no: { type: T.STRING(60), allowNull: false },
      player_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      tournament_id: { type: T.BIGINT.UNSIGNED, allowNull: false },
      type: {
        type: T.ENUM('participant', 'winner', 'runner_up', 'outstanding'),
        allowNull: false,
      },
      issued_by: { type: T.BIGINT.UNSIGNED, allowNull: false },
    },
    { tableName: 'certificates', timestamps: true, underscored: true },
  );
}

module.exports = { defineCertificate };
