const { createDatabase } = require('../../config/database');
const { defineUser } = require('./user');
const { definePlayer } = require('./player');
const { defineSport } = require('./sport');
const { definePlayerSport } = require('./playerSport');
const { defineTeam } = require('./team');
const { defineTeamMember } = require('./teamMember');
const { defineVenue } = require('./venue');

const sequelize = createDatabase();
const User = defineUser(sequelize);
const Player = definePlayer(sequelize);
const Sport = defineSport(sequelize);
const PlayerSport = definePlayerSport(sequelize);
const Team = defineTeam(sequelize);
const TeamMember = defineTeamMember(sequelize);
const Venue = defineVenue(sequelize);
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
Team.belongsTo(Sport, { foreignKey: 'sport_id', as: 'sport' });
Team.belongsToMany(Player, {
  through: TeamMember,
  foreignKey: 'team_id',
  otherKey: 'player_id',
  as: 'members',
});
Player.belongsToMany(Team, {
  through: TeamMember,
  foreignKey: 'player_id',
  otherKey: 'team_id',
  as: 'teams',
});
Team.belongsTo(Player, { foreignKey: 'captain_player_id', as: 'captain' });

module.exports = {
  sequelize,
  User,
  Player,
  Sport,
  PlayerSport,
  Team,
  TeamMember,
  Venue,
};
