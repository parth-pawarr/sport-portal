const { createDatabase } = require('../../config/database');
const { defineUser } = require('./user');
const { definePlayer } = require('./player');
const { defineSport } = require('./sport');
const { definePlayerSport } = require('./playerSport');
const { defineTeam } = require('./team');
const { defineTeamMember } = require('./teamMember');
const { defineVenue } = require('./venue');
const { defineTournament } = require('./tournament');
const { defineTournamentTeam } = require('./tournamentTeam');
const { defineTournamentVenue } = require('./tournamentVenue');
const { defineMatch } = require('./match');
const { defineAuditLog } = require('./auditLog');
const { defineStanding } = require('./standing');
const { definePlayerMatchStat } = require('./playerMatchStat');
const { defineAchievement } = require('./achievement');
const { defineAnnouncement } = require('./announcement');
const { defineNotification } = require('./notification');
const { defineEmailLog } = require('./emailLog');
const { defineCertificate } = require('./certificate');

const sequelize = createDatabase();
const User = defineUser(sequelize);
const Player = definePlayer(sequelize);
const Sport = defineSport(sequelize);
const PlayerSport = definePlayerSport(sequelize);
const Team = defineTeam(sequelize);
const TeamMember = defineTeamMember(sequelize);
const Venue = defineVenue(sequelize);
const Tournament = defineTournament(sequelize);
const TournamentTeam = defineTournamentTeam(sequelize);
const TournamentVenue = defineTournamentVenue(sequelize);
const Match = defineMatch(sequelize);
const AuditLog = defineAuditLog(sequelize);
const Standing = defineStanding(sequelize);
Standing.belongsTo(Tournament, {
  foreignKey: 'tournament_id',
  as: 'tournament',
});
Standing.belongsTo(Team, { foreignKey: 'team_id', as: 'team' });
const PlayerMatchStat = definePlayerMatchStat(sequelize);
const Achievement = defineAchievement(sequelize);
PlayerMatchStat.belongsTo(Match, { foreignKey: 'match_id', as: 'match' });
PlayerMatchStat.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });
Achievement.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });
Achievement.belongsTo(Tournament, {
  foreignKey: 'tournament_id',
  as: 'tournament',
});
const Announcement = defineAnnouncement(sequelize);
const Notification = defineNotification(sequelize);
const EmailLog = defineEmailLog(sequelize);
Announcement.belongsTo(Tournament, {
  foreignKey: 'tournament_id',
  as: 'tournament',
});
Announcement.belongsTo(User, { foreignKey: 'created_by', as: 'author' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Notification.belongsTo(Announcement, {
  foreignKey: 'announcement_id',
  as: 'announcement',
});
EmailLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
const Certificate = defineCertificate(sequelize);
Certificate.belongsTo(Player, { foreignKey: 'player_id', as: 'player' });
Certificate.belongsTo(Tournament, {
  foreignKey: 'tournament_id',
  as: 'tournament',
});
Certificate.belongsTo(User, { foreignKey: 'issued_by', as: 'issuer' });
Match.belongsTo(Tournament, { foreignKey: 'tournament_id', as: 'tournament' });
Match.belongsTo(Team, { foreignKey: 'team_a_id', as: 'teamA' });
Match.belongsTo(Team, { foreignKey: 'team_b_id', as: 'teamB' });
Match.belongsTo(Venue, { foreignKey: 'venue_id', as: 'venue' });
Match.belongsTo(User, { foreignKey: 'updated_by', as: 'updatedBy' });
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
Tournament.belongsTo(Sport, { foreignKey: 'sport_id', as: 'sport' });
Tournament.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
Tournament.belongsToMany(Team, {
  through: TournamentTeam,
  foreignKey: 'tournament_id',
  otherKey: 'team_id',
  as: 'teams',
});
Team.belongsToMany(Tournament, {
  through: TournamentTeam,
  foreignKey: 'team_id',
  otherKey: 'tournament_id',
  as: 'tournaments',
});
Tournament.belongsToMany(Venue, {
  through: TournamentVenue,
  foreignKey: 'tournament_id',
  otherKey: 'venue_id',
  as: 'venues',
});
Venue.belongsToMany(Tournament, {
  through: TournamentVenue,
  foreignKey: 'venue_id',
  otherKey: 'tournament_id',
  as: 'tournaments',
});

module.exports = {
  sequelize,
  User,
  Player,
  Sport,
  PlayerSport,
  Team,
  TeamMember,
  Venue,
  Tournament,
  TournamentTeam,
  TournamentVenue,
  Match,
  AuditLog,
  Standing,
  PlayerMatchStat,
  Achievement,
  Announcement,
  Notification,
  EmailLog,
  Certificate,
};
