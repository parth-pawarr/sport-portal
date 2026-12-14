const { createDatabase } = require('../../config/database');
const { defineUser } = require('./user');
const { definePlayer } = require('./player');

const sequelize = createDatabase();
const User = defineUser(sequelize);
const Player = definePlayer(sequelize);
User.hasOne(Player, { foreignKey: 'user_id', as: 'player' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Player };
