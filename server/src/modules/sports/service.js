const { UniqueConstraintError } = require('sequelize');
const { Sport } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

const duplicateError = () =>
  new AppError(
    409,
    'SPORT_NAME_TAKEN',
    'A sport with this name already exists',
  );

async function list({ include_inactive: includeInactive }, role) {
  if (includeInactive && role !== 'admin') {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Only Admins can include inactive sports',
    );
  }
  return Sport.findAll({
    where: includeInactive ? {} : { active: true },
    order: [['name', 'ASC']],
  });
}

async function create(values) {
  try {
    return await Sport.create({ ...values, active: true });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicateError();
    throw error;
  }
}

async function update(id, values) {
  const sport = await Sport.findByPk(id);
  if (!sport) throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
  try {
    await sport.update(values);
    return sport;
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicateError();
    throw error;
  }
}

async function setActive(id, active) {
  const sport = await Sport.findByPk(id);
  if (!sport) throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
  await sport.update({ active });
  return sport;
}

module.exports = { create, list, setActive, update };
