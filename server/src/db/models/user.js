const { DataTypes } = require('sequelize');

function defineUser(sequelize) {
  return sequelize.define('User', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(254), allowNull: false, unique: 'users_email_unique' },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.ENUM('admin', 'coordinator', 'player', 'viewer'),
      allowNull: false,
    },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { withPassword: { attributes: { include: ['password_hash'] } } },
  });
}

module.exports = { defineUser };
