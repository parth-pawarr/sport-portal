const { shuffleTeams } = require('./shuffle');

function seedPositions(size) {
  let positions = [1, 2];
  while (positions.length < size) {
    const sum = positions.length * 2 + 1;
    positions = positions.flatMap((position) => [position, sum - position]);
  }
  return positions;
}

function knockout(teams, options = {}, seed = options.seed) {
  const ordered = shuffleTeams(teams, seed);
  if (ordered.length < 2) return [];
  const size = 2 ** Math.ceil(Math.log2(ordered.length));
  const positions = seedPositions(size);
  const matches = [];
  let count = size / 2;
  let round = 1;
  while (count >= 1) {
    for (let i = 0; i < count; i++) {
      const key = `K${round}-${i}`;
      const match = {
        key,
        stage: 'knockout',
        round_number: round,
        status: 'scheduled',
        is_bye: false,
      };
      if (count > 1) {
        match.next_key = `K${round + 1}-${Math.floor(i / 2)}`;
        match.next_slot = i % 2 ? 'away' : 'home';
      }
      if (round === 1) {
        const a = ordered[positions[2 * i] - 1] ?? null;
        const b = ordered[positions[2 * i + 1] - 1] ?? null;
        match.team_a_id = a;
        match.team_b_id = b;
        if (a === null || b === null) {
          match.is_bye = true;
          match.status = 'completed';
          match.winner_team_id = a ?? b;
        }
      }
      matches.push(match);
    }
    count /= 2;
    round++;
  }
  const byKey = new Map(matches.map((match) => [match.key, match]));
  for (const match of matches.filter((item) => item.is_bye)) {
    const next = byKey.get(match.next_key);
    if (next)
      next[match.next_slot === 'home' ? 'team_a_id' : 'team_b_id'] =
        match.winner_team_id;
  }
  return matches;
}

module.exports = { knockout };
