const {
  Tournament,
  TournamentTeam,
  TournamentVenue,
  Sport,
  sequelize,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { getRuleDefaults } = require('./defaults');
const { missingRequiredRules, validateRulesForSport } = require('./rules');
const queries = require('./queries');
const assignments = require('./assignmentService');

function assertValidRules(rules, scoringType) {
  if (!validateRulesForSport(rules, scoringType)) {
    throw new AppError(
      400,
      'TOURNAMENT_RULES_INVALID_FOR_SPORT',
      'Tournament rules do not match the selected sport',
    );
  }
}

async function getSport(sportId, transaction) {
  const sport = await Sport.findByPk(sportId, { transaction });
  if (!sport) throw new AppError(404, 'SPORT_NOT_FOUND', 'Sport not found');
  return sport;
}

async function create(values, userId) {
  const sport = await getSport(values.sport_id);
  const rules = values.rules ?? getRuleDefaults(sport.scoring_type);
  assertValidRules(rules, sport.scoring_type);
  return Tournament.create({
    ...values,
    rules,
    created_by: userId,
    status: 'draft',
  });
}

async function update(id, values) {
  return sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    const lockedKeys = ['rules', 'format', 'sport_id'];
    if (
      tournament.status !== 'draft' &&
      lockedKeys.some((key) => Object.hasOwn(values, key))
    ) {
      throw new AppError(
        409,
        'TOURNAMENT_RULES_LOCKED',
        'Rules, format and sport can only change while draft',
      );
    }
    const nextSportId = values.sport_id ?? tournament.sport_id;
    const sport = await getSport(nextSportId, transaction);
    const sportChanged = String(nextSportId) !== String(tournament.sport_id);
    if (
      sportChanged &&
      (await TournamentTeam.count({
        where: { tournament_id: id },
        transaction,
      }))
    ) {
      throw new AppError(
        409,
        'TOURNAMENT_SPORT_HAS_TEAMS',
        'Remove entered teams before changing the tournament sport',
      );
    }
    const nextRules =
      values.rules ??
      (sportChanged ? getRuleDefaults(sport.scoring_type) : tournament.rules);
    if (Object.hasOwn(values, 'rules') || sportChanged)
      assertValidRules(nextRules, sport.scoring_type);
    const startDate = values.start_date ?? tournament.start_date;
    const endDate = values.end_date ?? tournament.end_date;
    if (endDate < startDate)
      throw new AppError(
        400,
        'INVALID_TOURNAMENT_DATES',
        'End date cannot be before start date',
      );
    await tournament.update({ ...values, rules: nextRules }, { transaction });
    return tournament;
  });
}

async function remove(id) {
  return sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    if (tournament.status !== 'draft')
      throw new AppError(
        409,
        'TOURNAMENT_NOT_DRAFT',
        'Only draft tournaments can be deleted',
      );
    await TournamentTeam.destroy({ where: { tournament_id: id }, transaction });
    await TournamentVenue.destroy({
      where: { tournament_id: id },
      transaction,
    });
    await tournament.destroy({ transaction });
  });
}

async function publish(id) {
  return sequelize.transaction(async (transaction) => {
    const tournament = await Tournament.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) throw queries.notFound();
    if (tournament.status !== 'draft')
      throw new AppError(
        409,
        'TOURNAMENT_NOT_DRAFT',
        'Only draft tournaments can be published',
      );
    const sport = await getSport(tournament.sport_id, transaction);
    assertValidRules(tournament.rules, sport.scoring_type);
    const [teamCount, venueCount] = await Promise.all([
      TournamentTeam.count({ where: { tournament_id: id }, transaction }),
      TournamentVenue.count({ where: { tournament_id: id }, transaction }),
    ]);
    const missing = [];
    if (teamCount < 2) missing.push('at least 2 teams');
    if (venueCount < 1) missing.push('at least 1 venue');
    if (tournament.end_date < tournament.start_date)
      missing.push('end_date on or after start_date');
    missing.push(
      ...missingRequiredRules(
        tournament.rules,
        sport.scoring_type,
        tournament.format,
      ),
    );
    if (missing.length) {
      throw new AppError(
        409,
        'TOURNAMENT_NOT_READY',
        'Tournament is missing required items',
        { missing },
      );
    }
    await tournament.update({ status: 'published' }, { transaction });
    return tournament;
  });
}

module.exports = {
  ...queries,
  ...assignments,
  create,
  publish,
  remove,
  update,
};
