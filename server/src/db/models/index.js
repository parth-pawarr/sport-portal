const { createDatabase } = require('../../config/database');
const { defineUser } = require('./user');
const { definePlayer } = require('./player');
const { defineSport } = require('./sport');
const { definePlayerSport } = require('./playerSport');

const sequelize = createDatabase();
const User = defineUser(sequelize);
const Player = definePlayer(sequelize);
const Sport = defineSport(sequelize);
const PlayerSport = definePlayerSport(sequelize);
User.hasOne(Player, { foreignKey: 'user_id', as: 'player' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Player.belongsToMany(Sport, {
  through: PlayerSport,
  foreignKey: 'player_id',
  otherKey: 'sport_id',
  as: 'sports',
});
Sport.belongsToMany(Player, {
  through: PlayerSport,
  foreignKey: 'sport_id',
  otherKey: 'player_id',
  as: 'players',
});

module.exports = { sequelize, User, Player, Sport, PlayerSport };
