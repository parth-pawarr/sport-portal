const {
  sequelize,
  Tournament,
  TournamentTeam,
  Match,
  Team,
  Venue,
  AuditLog,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { knockout } = require('./generators/knockout');
const { roundRobin } = require('./generators/roundRobin');
const { groupsKnockout } = require('./generators/groupsKnockout');
const { toRows } = require('./descriptors');

const formats = {
  knockout,
  round_robin: roundRobin,
  groups_knockout: groupsKnockout,
};

function assertDistinctTeams(rows) {
  if (
    rows.some((row) => row.team_a_id != null && row.team_a_id === row.team_b_id)
  ) {
    throw new AppError(
      400,
      'INVALID_FIXTURE_PAIRING',
      'A match cannot have the same team on both sides',
    );
  }
}

async function list(tournamentId, transaction) {
  return Match.findAll({
    where: { tournament_id: tournamentId },
    transaction,
    include: [
      { model: Team, as: 'teamA', attributes: ['id', 'name'] },
      { model: Team, as: 'teamB', attributes: ['id', 'name'] },
      { model: Venue, as: 'venue', attributes: ['id', 'name'] },
    ],
    order: [
      [sequelize.literal("FIELD(stage, 'group', 'round_robin', 'knockout')")],
      ['round', 'ASC'],
      ['match_no', 'ASC'],
    ],
  });
}

async function generate(
  tournamentId,
  { format, seed, regenerate = false },
  userId,
) {
  return sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(tournamentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament)
      throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
    const selectedFormat = format ?? tournament.format;
    if (!Object.hasOwn(formats, selectedFormat))
      throw new AppError(400, 'INVALID_FORMAT', 'Unknown fixture format');
    const entries = await TournamentTeam.findAll({
      where: { tournament_id: tournamentId },
      transaction,
      order: [
        [sequelize.literal('seed IS NULL'), 'ASC'],
        ['seed', 'ASC'],
        ['team_id', 'ASC'],
      ],
    });
    const minimum = selectedFormat === 'groups_knockout' ? 6 : 2;
    if (entries.length < minimum)
      throw new AppError(
        400,
        'NOT_ENOUGH_TEAMS',
        `At least ${minimum} registered teams are required`,
      );
    const existing = await Match.findAll({
      where: { tournament_id: tournamentId },
      transaction,
    });
    if (existing.length && !regenerate)
      throw new AppError(409, 'FIXTURES_EXIST', 'Fixtures already exist');
    if (
      existing.some(
        (m) =>
          !m.is_bye &&
          (m.status !== 'scheduled' || m.score_a != null || m.score_b != null),
      )
    ) {
      throw new AppError(
        409,
        'FIXTURES_IN_PROGRESS',
        'Fixtures have started and cannot be regenerated',
      );
    }
    let descriptors;
    try {
      descriptors = formats[selectedFormat](
        entries.map((entry) => entry.team_id),
        tournament.rules ?? {},
        seed,
      );
    } catch (error) {
      if (error instanceof RangeError)
        throw new AppError(400, 'INVALID_GROUPS', error.message);
      throw error;
    }
    if (existing.length)
      await Match.destroy({
        where: { tournament_id: tournamentId },
        transaction,
      });
    const rows = toRows(descriptors, tournamentId);
    assertDistinctTeams(rows);
    const created = [];
    for (const row of rows)
      created.push(await Match.create(row, { transaction }));
    const keys = new Map(
      descriptors.map((descriptor, i) => [descriptor.key, created[i].id]),
    );
    for (let i = 0; i < descriptors.length; i++) {
      if (descriptors[i].next_key)
        await created[i].update(
          { next_match_id: keys.get(descriptors[i].next_key) },
          { transaction },
        );
    }
    await AuditLog.create(
      {
        user_id: userId,
        action: 'fixtures.generate',
        entity: 'tournament',
        entity_id: tournamentId,
        old_value: { count: existing.length },
        new_value: {
          format: selectedFormat,
          seed: seed ?? null,
          regenerate,
          count: created.length,
        },
      },
      { transaction },
    );
    return list(tournamentId, transaction);
  });
}

module.exports = { assertDistinctTeams, generate, list };
