const {
  Match,
  Player,
  Sport,
  Team,
  Tournament,
  User,
  Venue,
} = require('../../db/models');
const { renderExcelReport, renderPdfReport } = require('./formatters');

async function loadTournaments() {
  const rows = await Tournament.findAll({
    include: [{ model: Sport, as: 'sport', attributes: ['name'] }],
    order: [['id', 'DESC']],
  });
  return {
    title: 'Tournaments Report',
    columns: [
      { header: 'ID', key: 'id' },
      { header: 'Name', key: 'name' },
      { header: 'Sport', key: 'sport' },
      { header: 'Format', key: 'format' },
      { header: 'Status', key: 'status' },
      { header: 'Start', key: 'start_date' },
      { header: 'End', key: 'end_date' },
    ],
    rows: rows.map((r) => ({
      id: r.id,
      name: r.name,
      sport: r.sport?.name ?? '',
      format: r.format,
      status: r.status,
      start_date: r.start_date,
      end_date: r.end_date,
    })),
  };
}

async function loadMatches(tournamentId) {
  const where = tournamentId ? { tournament_id: tournamentId } : {};
  const rows = await Match.findAll({
    where,
    include: [
      { model: Team, as: 'teamA', attributes: ['name'] },
      { model: Team, as: 'teamB', attributes: ['name'] },
      { model: Venue, as: 'venue', attributes: ['name'] },
    ],
    order: [
      ['tournament_id', 'DESC'],
      ['match_no', 'ASC'],
    ],
  });
  return {
    title: 'Matches and Results Report',
    columns: [
      { header: 'Match', key: 'match_no' },
      { header: 'Home', key: 'home' },
      { header: 'Away', key: 'away' },
      { header: 'Score', key: 'score' },
      { header: 'Status', key: 'status' },
      { header: 'Venue', key: 'venue' },
    ],
    rows: rows.map((r) => ({
      match_no: `M${r.match_no}`,
      home: r.teamA?.name ?? 'TBD',
      away: r.teamB?.name ?? 'TBD',
      score:
        r.score_a != null && r.score_b != null
          ? `${r.score_a}-${r.score_b}`
          : '-',
      status: r.status,
      venue: r.venue?.name ?? 'TBD',
    })),
  };
}

async function loadPlayers() {
  const rows = await Player.findAll({
    include: [{ model: User, as: 'user', attributes: ['name', 'status'] }],
    order: [['id', 'DESC']],
  });
  return {
    title: 'Players Report',
    columns: [
      { header: 'ID', key: 'id' },
      { header: 'Name', key: 'name' },
      { header: 'Enrollment', key: 'enrollment_no' },
      { header: 'Department', key: 'department' },
      { header: 'Year', key: 'year' },
    ],
    rows: rows.map((r) => ({
      id: r.id,
      name: r.user?.name ?? '',
      enrollment_no: r.enrollment_no,
      department: r.department,
      year: r.year,
    })),
  };
}

async function loadTeams() {
  const rows = await Team.findAll({
    include: [{ model: Sport, as: 'sport', attributes: ['name'] }],
    order: [['id', 'DESC']],
  });
  return {
    title: 'Teams Report',
    columns: [
      { header: 'ID', key: 'id' },
      { header: 'Name', key: 'name' },
      { header: 'Sport', key: 'sport' },
    ],
    rows: rows.map((r) => ({
      id: r.id,
      name: r.name,
      sport: r.sport?.name ?? '',
    })),
  };
}

const loaders = {
  tournaments: loadTournaments,
  matches: loadMatches,
  players: loadPlayers,
  teams: loadTeams,
};

async function generateReport(type, format, tournamentId) {
  const dataset = await loaders[type](tournamentId);
  if (format === 'pdf') {
    return {
      contentType: 'application/pdf',
      extension: 'pdf',
      buffer: await renderPdfReport(
        dataset.title,
        dataset.columns,
        dataset.rows,
      ),
    };
  }
  if (format === 'xlsx') {
    return {
      contentType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      extension: 'xlsx',
      buffer: await renderExcelReport(type, dataset.columns, dataset.rows),
    };
  }
  return { type, ...dataset };
}

module.exports = { generateReport };
