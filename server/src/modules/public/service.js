const { Op } = require('sequelize');
const {
  sequelize,
  Tournament,
  Team,
  Venue,
  Sport,
  Player,
  User,
  Match,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const serialize = require('./serializers');

const visible = ['published', 'ongoing', 'completed'];
const notFound = () =>
  new AppError(404, 'PUBLIC_RESOURCE_NOT_FOUND', 'Not found');
const publicInclude = [
  { model: Sport, as: 'sport', attributes: ['name'], required: true },
  {
    model: Team,
    as: 'teams',
    attributes: ['id', 'name'],
    through: { attributes: [] },
  },
];

async function listTournaments(query) {
  const where = { status: query.status ? query.status : { [Op.in]: visible } };
  if (query.sport_id) where.sport_id = query.sport_id;
  if (query.search) where.name = { [Op.like]: `%${query.search}%` };
  const include = publicInclude.map((item) =>
    item.as === 'sport' && query.sport
      ? { ...item, where: { name: { [Op.like]: `%${query.sport}%` } } }
      : item,
  );
  const { rows, count } = await Tournament.findAndCountAll({
    where,
    attributes: [
      'id',
      'name',
      'sport_id',
      'format',
      'start_date',
      'end_date',
      'status',
    ],
    include,
    distinct: true,
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
    order: [
      ['start_date', 'DESC'],
      ['id', 'DESC'],
    ],
  });
  return {
    page: query.page,
    limit: query.limit,
    total: count,
    items: rows.map(serialize.tournamentSummary),
  };
}

async function getTournament(id) {
  const row = await Tournament.findOne({
    where: { id, status: { [Op.in]: visible } },
    attributes: [
      'id',
      'name',
      'sport_id',
      'format',
      'start_date',
      'end_date',
      'status',
      'rules',
    ],
    include: [
      ...publicInclude,
      {
        model: Venue,
        as: 'venues',
        attributes: ['name'],
        through: { attributes: [] },
      },
    ],
  });
  if (!row) throw notFound();
  return serialize.tournamentDetail(row);
}

async function getPublicFixtures(id) {
  const tournament = await Tournament.findOne({
    where: { id, status: 'published' },
    attributes: ['id'],
  });
  if (!tournament) throw notFound();
  const rows = await Match.findAll({
    where: { tournament_id: id },
    attributes: [
      'stage',
      'round',
      'group_label',
      'match_no',
      'home_source',
      'away_source',
      'status',
      'is_bye',
      'scheduled_at',
    ],
    include: [
      { model: Team, as: 'teamA', attributes: ['name'] },
      { model: Team, as: 'teamB', attributes: ['name'] },
      { model: Venue, as: 'venue', attributes: ['name'] },
    ],
    order: [
      [sequelize.literal("FIELD(stage, 'group', 'round_robin', 'knockout')")],
      ['round', 'ASC'],
      ['match_no', 'ASC'],
    ],
  });
  return rows.map(serialize.fixture);
}

async function getTeam(id) {
  const row = await Team.findOne({
    where: { id },
    attributes: ['id', 'name'],
    include: [
      { model: Sport, as: 'sport', attributes: ['name'], required: true },
      {
        model: Tournament,
        as: 'tournaments',
        attributes: [],
        through: { attributes: [] },
        where: { status: { [Op.in]: visible } },
        required: true,
      },
      {
        model: Player,
        as: 'members',
        attributes: ['id'],
        through: { attributes: [] },
        include: [
          { model: User, as: 'user', attributes: ['name'], required: true },
        ],
      },
    ],
  });
  if (!row) throw notFound();
  return serialize.teamDetail(row);
}

async function listVenues() {
  const rows = await Venue.findAll({
    attributes: ['id', 'name', 'type', 'location'],
    order: [['name', 'ASC']],
  });
  return { items: rows.map(serialize.venue) };
}

module.exports = {
  getFixtures: getPublicFixtures,
  getTeam,
  getTournament,
  listTournaments,
  listVenues,
};
