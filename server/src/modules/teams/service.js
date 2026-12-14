const { UniqueConstraintError } = require('sequelize');
const { Sport, Team, TeamMember, sequelize } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const queries = require('./queries');
const memberships = require('./membershipService');

const duplicateTeam = () =>
  new AppError(
    409,
    'TEAM_NAME_TAKEN',
    'A team with this name already exists for this sport',
  );
const notFound = () => new AppError(404, 'TEAM_NOT_FOUND', 'Team not found');

async function create(values) {
  if (!(await Sport.findByPk(values.sport_id)))
    throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
  try {
    return await Team.create({ ...values, captain_player_id: null });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicateTeam();
    throw error;
  }
}

async function update(id, values) {
  try {
    return await sequelize.transaction(async (transaction) => {
      const team = await Team.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!team) throw notFound();
      if (
        values.sport_id &&
        String(values.sport_id) !== String(team.sport_id)
      ) {
        if (!(await Sport.findByPk(values.sport_id, { transaction }))) {
          throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
        }
        if (await TeamMember.count({ where: { team_id: id }, transaction })) {
          throw new AppError(
            409,
            'TEAM_SPORT_LOCKED',
            'A team sport cannot change while it has members',
          );
        }
      }
      await team.update(values, { transaction });
      return team;
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicateTeam();
    throw error;
  }
}

async function remove(id) {
  return sequelize.transaction(async (transaction) => {
    const team = await Team.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!team) throw notFound();
    await TeamMember.destroy({ where: { team_id: id }, transaction });
    await team.destroy({ transaction });
  });
}

module.exports = { ...queries, ...memberships, create, remove, update };
