const { Op } = require('sequelize');
const { Player, Sport, Team, TeamMember, User } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

async function list({ page, limit, search, sport_id }) {
  const term = search.replace(/[\\%_]/g, '\\$&');
  const where = {};
  if (term) where.name = { [Op.like]: `%${term}%` };
  if (sport_id) where.sport_id = sport_id;
  const result = await Team.findAndCountAll({
    where,
    include: [{ model: Sport, as: 'sport', attributes: ['id', 'name'] }],
    limit,
    offset: (page - 1) * limit,
    order: [['name', 'ASC']],
    distinct: true,
  });
  return { items: result.rows, page, limit, total: result.count };
}

async function getById(id, role) {
  const team = await Team.findByPk(id, {
    include: [{ model: Sport, as: 'sport', attributes: ['id', 'name'] }],
  });
  if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Team not found');
  const assignments = await TeamMember.findAll({
    where: { team_id: id },
    attributes: ['player_id'],
  });
  const managers = ['admin', 'coordinator'].includes(role);
  const attributes = ['id', 'department'];
  if (managers) attributes.push('enrollment_no');
  const players = assignments.length
    ? await Player.findAll({
        where: { id: assignments.map((row) => row.player_id) },
        attributes,
        include: [{ model: User, as: 'user', attributes: ['name'] }],
      })
    : [];
  const members = players
    .map((player) => {
      const row = player.get({ plain: true });
      return {
        id: row.id,
        name: row.user.name,
        department: row.department,
        ...(managers ? { enrollment_no: row.enrollment_no } : {}),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  return { ...team.get({ plain: true }), members };
}

async function getMyTeams(userId) {
  const player = await Player.findOne({ where: { user_id: userId } });
  if (!player)
    throw new AppError(
      404,
      'PLAYER_PROFILE_NOT_FOUND',
      'Player profile not found',
    );
  const rows = await TeamMember.findAll({
    where: { player_id: player.id },
    attributes: ['team_id'],
  });
  if (!rows.length) return [];
  const teams = await Team.findAll({
    where: { id: rows.map((row) => row.team_id) },
    include: [{ model: Sport, as: 'sport', attributes: ['id', 'name'] }],
    order: [['name', 'ASC']],
  });
  return teams.map((team) => team.get({ plain: true }));
}

module.exports = { getById, getMyTeams, list };
