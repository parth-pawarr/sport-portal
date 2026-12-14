const { Op } = require('sequelize');
const { Sport, Team, Tournament, User, Venue } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

const visibleStatuses = ['published', 'ongoing', 'completed'];
const notFound = () =>
  new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');

async function list(filters, role) {
  const where = {};
  const term = filters.search.replace(/[\\%_]/g, '\\$&');
  if (term) where.name = { [Op.like]: `%${term}%` };
  if (filters.sport_id) where.sport_id = filters.sport_id;
  if (filters.format) where.format = filters.format;
  const staff = ['admin', 'coordinator'].includes(role);
  if (!staff && filters.status && !visibleStatuses.includes(filters.status)) {
    return { items: [], page: filters.page, limit: filters.limit, total: 0 };
  }
  const requestedStatus = filters.status;
  where.status =
    requestedStatus ??
    (staff
      ? { [Op.in]: ['draft', ...visibleStatuses] }
      : { [Op.in]: visibleStatuses });
  const found = await Tournament.findAndCountAll({
    where,
    include: [
      { model: Sport, as: 'sport', attributes: ['id', 'name', 'scoring_type'] },
    ],
    limit: filters.limit,
    offset: (filters.page - 1) * filters.limit,
    order: [
      ['start_date', 'DESC'],
      ['id', 'DESC'],
    ],
    distinct: true,
  });
  return {
    items: found.rows,
    page: filters.page,
    limit: filters.limit,
    total: found.count,
  };
}

async function getById(id, role) {
  const tournament = await Tournament.findByPk(id, {
    include: [
      { model: Sport, as: 'sport', attributes: ['id', 'name', 'scoring_type'] },
      { model: User, as: 'creator', attributes: ['id', 'name'] },
      {
        model: Team,
        as: 'teams',
        through: { attributes: ['seed', 'group_label'] },
      },
      { model: Venue, as: 'venues', through: { attributes: [] } },
    ],
    order: [[{ model: Team, as: 'teams' }, 'name', 'ASC']],
  });
  if (!tournament) throw notFound();
  if (
    !['admin', 'coordinator'].includes(role) &&
    !visibleStatuses.includes(tournament.status)
  )
    throw notFound();
  return tournament;
}

async function getRuleDefaults(sportId) {
  const sport = await Sport.findByPk(sportId);
  if (!sport) throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
  const { getRuleDefaults: defaultsFor } = require('./defaults');
  return { sport, rules: defaultsFor(sport.scoring_type) };
}

module.exports = { getById, getRuleDefaults, list, notFound };
