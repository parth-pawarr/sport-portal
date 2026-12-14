const { UniqueConstraintError } = require('sequelize');
const {
  Player,
  Team,
  TeamMember,
  User,
  sequelize,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { getById } = require('./queries');

const notFound = () => new AppError(404, 'TEAM_NOT_FOUND', 'Team not found');
const alreadyAssigned = () =>
  new AppError(
    409,
    'PLAYER_ALREADY_IN_TEAM',
    'Player already belongs to a team in this sport',
  );

async function addMember(teamId, playerId) {
  try {
    await sequelize.transaction(async (transaction) => {
      const team = await Team.findByPk(teamId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!team) throw notFound();
      const player = await Player.findByPk(playerId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
        include: [{ model: User, as: 'user', attributes: ['id', 'status'] }],
      });
      if (!player)
        throw new AppError(
          404,
          'PLAYER_PROFILE_NOT_FOUND',
          'Player profile not found',
        );
      if (player.user.status !== 'active')
        throw new AppError(
          409,
          'PLAYER_INACTIVE',
          'An inactive player cannot join a team',
        );
      const existing = await TeamMember.findOne({
        where: { player_id: playerId, sport_id: team.sport_id },
        transaction,
      });
      if (existing) throw alreadyAssigned();
      await TeamMember.create(
        { team_id: teamId, player_id: playerId, sport_id: team.sport_id },
        { transaction },
      );
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw alreadyAssigned();
    throw error;
  }
  return getById(teamId, 'admin');
}

async function removeMember(teamId, playerId) {
  return sequelize.transaction(async (transaction) => {
    const team = await Team.findByPk(teamId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!team) throw notFound();
    const member = await TeamMember.findOne({
      where: { team_id: teamId, player_id: playerId },
      transaction,
    });
    if (!member)
      throw new AppError(
        404,
        'TEAM_MEMBER_NOT_FOUND',
        'Player is not a member of this team',
      );
    if (String(team.captain_player_id) === String(playerId))
      await team.update({ captain_player_id: null }, { transaction });
    await member.destroy({ transaction });
  });
}

async function setCaptain(teamId, playerId) {
  await sequelize.transaction(async (transaction) => {
    const team = await Team.findByPk(teamId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!team) throw notFound();
    const member = await TeamMember.findOne({
      where: { team_id: teamId, player_id: playerId },
      transaction,
    });
    if (!member)
      throw new AppError(
        409,
        'CAPTAIN_NOT_MEMBER',
        'Captain must be a current team member',
      );
    await team.update({ captain_player_id: playerId }, { transaction });
  });
  return getById(teamId, 'admin');
}

module.exports = { addMember, removeMember, setCaptain };
