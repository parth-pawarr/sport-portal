const { shuffleTeams } = require('./shuffle');

function roundRobin(teams, options = {}, seed) {
  const ring = shuffleTeams(teams, seed);
  if (ring.length < 2) return [];
  if (ring.length % 2) ring.push(null);
  const matches = [];
  const rounds = ring.length - 1;
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < ring.length / 2; i++) {
      const a = ring[i];
      const b = ring[ring.length - 1 - i];
      if (a === null || b === null) continue;
      const [home, away] = (round + i) % 2 ? [b, a] : [a, b];
      matches.push({
        stage: 'round_robin',
        round_number: round + 1,
        team_a_id: home,
        team_b_id: away,
      });
    }
    ring.splice(1, 0, ring.pop());
  }
  if (options.round_robin_legs === 2) {
    matches.push(
      ...matches.map((match) => ({
        ...match,
        round_number: match.round_number + rounds,
        team_a_id: match.team_b_id,
        team_b_id: match.team_a_id,
      })),
    );
  }
  return matches;
}

module.exports = { roundRobin };
