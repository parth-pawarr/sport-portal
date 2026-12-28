function tournamentSummary(row) {
  const value = row.get({ plain: true });
  return {
    id: value.id,
    name: value.name,
    sport_id: value.sport_id,
    sport: value.sport?.name,
    format: value.format,
    start_date: value.start_date,
    end_date: value.end_date,
    status: value.status,
    team_count: value.teams?.length ?? 0,
  };
}

function tournamentDetail(row) {
  const value = row.get({ plain: true });
  return {
    ...tournamentSummary(row),
    venues: (value.venues ?? []).map(({ name }) => ({ name })),
    teams: (value.teams ?? []).map(({ id, name }) => ({ id, name })),
    rules_summary: {
      points: {
        win: value.rules.points.win,
        draw: value.rules.points.draw,
        loss: value.rules.points.loss,
      },
      tie_break_order: [...value.rules.tie_break_order],
    },
  };
}

function teamDetail(row) {
  const value = row.get({ plain: true });
  return {
    id: value.id,
    name: value.name,
    sport: value.sport.name,
    members: value.members.map((member) => ({ name: member.user.name })),
  };
}

function venue(row) {
  const value = row.get({ plain: true });
  return {
    id: value.id,
    name: value.name,
    type: value.type,
    location: value.location,
  };
}

function fixture(row) {
  const value = row.get({ plain: true });
  return {
    stage: value.stage,
    round_number: value.round,
    group_name: value.group_label,
    match_number: value.match_no,
    home_team_name: value.teamA?.name ?? null,
    away_team_name: value.teamB?.name ?? null,
    home_source: value.home_source,
    away_source: value.away_source,
    status: value.status,
    is_bye: value.is_bye,
    scheduled_at: value.scheduled_at,
    venue_name: value.venue?.name ?? null,
  };
}

module.exports = {
  tournamentSummary,
  tournamentDetail,
  teamDetail,
  venue,
  fixture,
};
