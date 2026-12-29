const {
  Op,
  ForeignKeyConstraintError,
  UniqueConstraintError,
} = require('sequelize');
const { sequelize, Venue } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

const duplicateError = () =>
  new AppError(
    409,
    'VENUE_NAME_TAKEN',
    'A venue with this name already exists',
  );

async function list({ page, limit, search, type }) {
  const term = search.replace(/[\\%_]/g, '\\$&');
  const where = {};
  if (term) where.name = { [Op.like]: `%${term}%` };
  if (type) where.type = type;
  const result = await Venue.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [['name', 'ASC']],
  });
  return { items: result.rows, page, limit, total: result.count };
}

async function getById(id) {
  const venue = await Venue.findByPk(id);
  if (!venue) throw new AppError(404, 'VENUE_NOT_FOUND', 'Venue not found');
  return venue;
}

async function create(values) {
  try {
    return await Venue.create(values);
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw duplicateError();
    throw error;
  }
}

async function update(id, values) {
  return sequelize.transaction(async (transaction) => {
    const venue = await Venue.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!venue) throw new AppError(404, 'VENUE_NOT_FOUND', 'Venue not found');
    try {
      await venue.update(values, { transaction });
      return venue;
    } catch (error) {
      if (error instanceof UniqueConstraintError) throw duplicateError();
      throw error;
    }
  });
}

async function remove(id) {
  const venue = await getById(id);
  try {
    await venue.destroy();
  } catch (error) {
    if (error instanceof ForeignKeyConstraintError) {
      throw new AppError(
        409,
        'VENUE_IN_USE',
        'A venue in use cannot be deleted',
      );
    }
    throw error;
  }
}

module.exports = { create, getById, list, remove, update };
