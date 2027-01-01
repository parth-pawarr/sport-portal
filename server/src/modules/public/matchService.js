const { Op } = require('sequelize');
const { Match, Sport, Team, Tournament, Venue } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const serialize = require('./serializers');

const visible = ['published', 'ongoing', 'completed'];
const notFound = () =>
  new AppError(404, 'PUBLIC_RESOURCE_NOT_FOUND', 'Not found');

const matchAttributes = [
  'id',
  'tournament_id',
  'stage',
  'round',
  'group_label',
  'match_no',
  'scheduled_at',
  'started_at',
  'ended_at',
  'status',
  'status_reason',
  'score_a',
  'score_b',
  'score_detail',
  'is_bye',
  'version',
];

const matchInclude = [
  {
    model: Tournament,
    as: 'tournament',
    attributes: ['id', 'name'],
    where: { status: { [Op.in]: visible } },
    required: true,
    include: [
      { model: Sport, as: 'sport', attributes: ['name', 'scoring_type'] },
    ],
  },
  { model: Team, as: 'teamA', attributes: ['id', 'name'] },
  { model: Team, as: 'teamB', attributes: ['id', 'name'] },
  { model: Venue, as: 'venue', attributes: ['name'] },
];

async function listLiveMatches() {
  const rows = await Match.findAll({
    where: { status: 'live' },
    attributes: matchAttributes,
    include: matchInclude,
    order: [
      ['started_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
  return { items: rows.map(serialize.publicMatch) };
}

async function getPublicMatch(id) {
  const row = await Match.findOne({
    where: { id },
    attributes: matchAttributes,
    include: matchInclude,
  });
  if (!row) throw notFound();
  return serialize.publicMatch(row);
}

module.exports = { getPublicMatch, listLiveMatches };
