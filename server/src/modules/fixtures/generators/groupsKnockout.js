const { shuffleTeams } = require('./shuffle');
const { roundRobin } = require('./roundRobin');
const { knockout } = require('./knockout');

function groupLabel(index) {
  let label = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  }
  return label;
}

function distributeGroups(teams, maximum) {
  const count = Math.ceil(teams.length / maximum);
  if (teams.length < 6 || Math.floor(teams.length / count) < 3) {
    throw new RangeError(
      'Groups require at least 3 teams each with the selected group size',
    );
  }
  const groups = Array.from({ length: count }, () => []);
  teams.forEach((team, index) => {
    const row = Math.floor(index / count);
    const column = index % count;
    groups[row % 2 ? count - 1 - column : column].push(team);
  });
  return groups;
}

function ordinal(rank) {
  return rank === 0 ? 'winner' : rank === 1 ? 'runner-up' : `place ${rank + 1}`;
}

function groupsKnockout(teams, options = {}, seed) {
  const groups = distributeGroups(
    shuffleTeams(teams, seed),
    options.group_size ?? 5,
  );
  const advance = options.teams_advancing_per_group ?? 2;
  if (groups.some((group) => group.length < advance)) {
    throw new RangeError(
      'Advancing teams cannot exceed the number of teams in a group',
    );
  }
  const matches = groups.flatMap((group, index) =>
    roundRobin(group).map((match) => ({
      ...match,
      stage: 'group',
      group_label: groupLabel(index),
    })),
  );
  const qualifiers = [];
  for (let rank = 0; rank < advance; rank++) {
    groups.forEach((_, index) =>
      qualifiers.push(`Group ${groupLabel(index)} ${ordinal(rank)}`),
    );
  }
  const ordered = separateGroups(qualifiers, advance, groups.length);
  const bracket = knockout(ordered);
  for (const match of bracket) {
    if ('team_a_id' in match) {
      match.home_source = match.team_a_id;
      delete match.team_a_id;
    }
    if ('team_b_id' in match) {
      match.away_source = match.team_b_id;
      delete match.team_b_id;
    }
    delete match.winner_team_id;
  }
  return [...matches, ...bracket];
}

function separateGroups(qualifiers, advance, groupCount) {
  const ordered = [...qualifiers];
  const groupOf = (source) => source.split(' ')[1];
  const pairs = (values) =>
    knockout(values).filter((m) => m.round_number === 1);
  const conflicts = (values) =>
    pairs(values).filter(
      (m) =>
        m.team_a_id &&
        m.team_b_id &&
        groupOf(m.team_a_id) === groupOf(m.team_b_id),
    ).length;
  // Swap within a finishing rank. Separation may be impossible with few groups or many qualifiers.
  for (let i = 0; i < advance * groupCount; i++) {
    for (let j = i + 1; j < advance * groupCount; j++) {
      if (Math.floor(i / groupCount) !== Math.floor(j / groupCount)) continue;
      const before = conflicts(ordered);
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      if (conflicts(ordered) >= before)
        [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
  }
  return ordered;
}

module.exports = { groupsKnockout, distributeGroups };
