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
  return { id: value.id, name: value.name, type: value.type, location: value.location };
}

module.exports = { tournamentSummary, tournamentDetail, teamDetail, venue };
