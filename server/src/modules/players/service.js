const { Op, UniqueConstraintError } = require('sequelize');
const {
  Player,
  PlayerSport,
  Sport,
  User,
  sequelize,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

const duplicate = () =>
  new AppError(409, 'ENROLLMENT_TAKEN', 'Enrollment number is already in use');
const userAttributes = ['id', 'name', 'email', 'role', 'status'];

function present(player) {
  if (!player) return null;
  const row = player.get({ plain: true });
  return {
    ...row,
    name: row.user.name,
    email: row.user.email,
    role: row.user.role,
    status: row.user.status,
    user: undefined,
  };
}

async function findOwn(userId, transaction) {
  const player = await Player.findOne({
    where: { user_id: userId },
    include: [{ model: User, as: 'user', attributes: userAttributes }],
    transaction,
  });
  return present(player);
}

async function getOwn(userId, transaction) {
  const player = await findOwn(userId, transaction);
  if (!player) {
    throw new AppError(
      404,
      'PLAYER_PROFILE_NOT_FOUND',
      'Player profile not found. Complete your profile.',
    );
  }
  return player;
}

async function getOwnSports(userId, transaction) {
  const player = await Player.findOne({
    where: { user_id: userId },
    transaction,
  });
  if (!player) {
    throw new AppError(
      404,
      'PLAYER_PROFILE_NOT_FOUND',
      'Player profile not found. Complete your profile.',
    );
  }
  const preferences = await PlayerSport.findAll({
    where: { player_id: player.id },
    attributes: ['sport_id'],
    transaction,
  });
  if (!preferences.length) return [];
  return Sport.findAll({
    where: { id: preferences.map((row) => row.sport_id) },
    order: [['name', 'ASC']],
    transaction,
  });
}

async function replaceOwnSports(userId, sportIds) {
  return sequelize.transaction(async (transaction) => {
    const player = await Player.findOne({
      where: { user_id: userId },
      transaction,
    });
    if (!player) {
      throw new AppError(
        404,
        'PLAYER_PROFILE_NOT_FOUND',
        'Player profile not found. Complete your profile.',
      );
    }
    const sports = sportIds.length
      ? await Sport.findAll({
          where: { id: sportIds, active: true },
          transaction,
          lock: transaction.LOCK.UPDATE,
        })
      : [];
    if (sports.length !== sportIds.length) {
      throw new AppError(
        400,
        'INVALID_SPORT_PREFERENCES',
        'Only existing active sports can be selected',
      );
    }
    await PlayerSport.destroy({ where: { player_id: player.id }, transaction });
    if (sportIds.length) {
      await PlayerSport.bulkCreate(
        sportIds.map((sport_id) => ({
          player_id: player.id,
          sport_id,
        })),
        { transaction },
      );
    }
    return getOwnSports(userId, transaction);
  });
}

async function saveOwn(userId, values) {
  try {
    return await sequelize.transaction(async (transaction) => {
      const [player, created] = await Player.findOrCreate({
        where: { user_id: userId },
        defaults: { user_id: userId, ...values },
        transaction,
      });
      if (!created) await player.update(values, { transaction });
      return { player: await getOwn(userId, transaction), created };
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicate();
    throw error;
  }
}

function managerInclude() {
  return [{ model: User, as: 'user', attributes: userAttributes }];
}

async function list({ page, limit, search }) {
  const term = search.replace(/[\\%_]/g, '\\$&');
  const where = term
    ? {
        [Op.or]: [
          { enrollment_no: { [Op.like]: `%${term}%` } },
          { department: { [Op.like]: `%${term}%` } },
          { '$user.name$': { [Op.like]: `%${term}%` } },
        ],
      }
    : {};
  const result = await Player.findAndCountAll({
    where,
    include: managerInclude(),
    limit,
    offset: (page - 1) * limit,
    order: [['id', 'ASC']],
    distinct: true,
  });
  return { items: result.rows.map(present), page, limit, total: result.count };
}

async function getById(id) {
  const player = await Player.findByPk(id, { include: managerInclude() });
  if (!player)
    throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player profile not found');
  return present(player);
}

async function updateById(id, values) {
  const player = await Player.findByPk(id);
  if (!player)
    throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player profile not found');
  try {
    await player.update(values);
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicate();
    throw error;
  }
  return getById(id);
}

async function setStatus(id, status) {
  const player = await Player.findByPk(id, { include: managerInclude() });
  if (!player)
    throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player profile not found');
  await player.user.update({ status });
  return { ...present(player), status };
}

module.exports = {
  getById,
  getOwn,
  getOwnSports,
  list,
  replaceOwnSports,
  saveOwn,
  setStatus,
  updateById,
};
