function toRows(descriptors, tournamentId) {
  return descriptors.map((match, index) => ({
    tournament_id: tournamentId,
    stage: match.stage,
    round: match.round_number,
    match_no: index + 1,
    group_label: match.group_label ?? null,
    team_a_id: match.team_a_id ?? null,
    team_b_id: match.team_b_id ?? null,
    home_source: match.home_source ?? null,
    away_source: match.away_source ?? null,
    next_slot: match.next_slot ?? null,
    status: match.status ?? 'scheduled',
    is_bye: match.is_bye ?? false,
    winner_team_id: match.winner_team_id ?? null,
  }));
}

module.exports = { toRows };
