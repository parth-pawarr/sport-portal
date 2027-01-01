const { Match } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

async function loadNextMatch(match, transaction) {
  if (!match.next_match_id) return null;
  if (!['home', 'away'].includes(match.next_slot)) {
    throw new AppError(
      409,
      'INVALID_BRACKET',
      'Next match slot is not configured',
    );
  }
  const nextMatch = await Match.findByPk(match.next_match_id, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (!nextMatch) {
    throw new AppError(409, 'INVALID_BRACKET', 'Next match does not exist');
  }
  return nextMatch;
}

async function advanceWinner(match, winnerTeamId, transaction) {
  if (!match.next_match_id || !winnerTeamId) return null;
  const nextMatch = await loadNextMatch(match, transaction);
  const slotField = match.next_slot === 'home' ? 'team_a_id' : 'team_b_id';
  const otherField = match.next_slot === 'home' ? 'team_b_id' : 'team_a_id';

  if (nextMatch[slotField] != null) {
    if (String(nextMatch[slotField]) === String(winnerTeamId)) return nextMatch;
    throw new AppError(
      409,
      'BRACKET_CONFLICT',
      'Next match slot is already occupied by another team',
    );
  }
  if (
    nextMatch[otherField] != null &&
    String(nextMatch[otherField]) === String(winnerTeamId)
  ) {
    throw new AppError(
      409,
      'BRACKET_CONFLICT',
      'Team is already placed in the other slot of the next match',
    );
  }
  await nextMatch.update({ [slotField]: winnerTeamId }, { transaction });
  return nextMatch;
}

async function updateDownstreamWinner(
  match,
  oldWinnerId,
  newWinnerId,
  transaction,
) {
  if (
    !match.next_match_id ||
    String(oldWinnerId ?? '') === String(newWinnerId ?? '')
  ) {
    return null;
  }
  const nextMatch = await loadNextMatch(match, transaction);
  if (nextMatch.status !== 'scheduled') {
    throw new AppError(
      409,
      'BRACKET_LOCKED',
      'Cannot change winner after the next match has started',
    );
  }
  const slotField = match.next_slot === 'home' ? 'team_a_id' : 'team_b_id';
  const otherField = match.next_slot === 'home' ? 'team_b_id' : 'team_a_id';
  if (
    newWinnerId &&
    nextMatch[otherField] != null &&
    String(nextMatch[otherField]) === String(newWinnerId)
  ) {
    throw new AppError(
      409,
      'BRACKET_CONFLICT',
      'Team is already placed in the other slot of the next match',
    );
  }
  await nextMatch.update({ [slotField]: newWinnerId ?? null }, { transaction });
  return nextMatch;
}

module.exports = { advanceWinner, updateDownstreamWinner };
