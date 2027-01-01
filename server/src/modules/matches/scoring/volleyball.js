const { z } = require('zod');

const detailSchema = z
  .object({
    sets: z
      .array(
        z
          .object({ a: z.number().int().min(0), b: z.number().int().min(0) })
          .strict(),
      )
      .min(1),
  })
  .strict();

function resolveRules(rules = {}) {
  const setsToWin = rules?.volleyball_sets_to_win ?? 3;
  if (!Number.isInteger(setsToWin) || setsToWin < 1) {
    throw new Error('Invalid volleyball sets-to-win rule');
  }
  return {
    setsToWin,
    maxSets: setsToWin * 2 - 1,
    regularPoints: rules?.volleyball_points_per_set ?? 25,
    decidingPoints: rules?.volleyball_deciding_set_points ?? 15,
  };
}

function setWinner(set, target) {
  const high = Math.max(set.a, set.b);
  const low = Math.min(set.a, set.b);
  if (high >= target && high - low >= 2) return set.a > set.b ? 'a' : 'b';
  return null;
}

function validateScore(detail, rules = {}) {
  const parsed = detailSchema.parse(detail);
  const { setsToWin, maxSets, regularPoints, decidingPoints } =
    resolveRules(rules);
  if (parsed.sets.length > maxSets) {
    throw new Error('Too many volleyball sets');
  }
  let aWins = 0;
  let bWins = 0;
  parsed.sets.forEach((set, index) => {
    const target = index === maxSets - 1 ? decidingPoints : regularPoints;
    const high = Math.max(set.a, set.b);
    const low = Math.min(set.a, set.b);
    if (high > target && high - low > 2) {
      throw new Error('Set score exceeds the two-point winning margin');
    }
    const won = setWinner(set, target);
    if (won === 'a') aWins += 1;
    if (won === 'b') bWins += 1;
    if (index < parsed.sets.length - 1 && !won) {
      throw new Error('Only the final set may be in progress');
    }
    if (
      index < parsed.sets.length - 1 &&
      (aWins >= setsToWin || bWins >= setsToWin)
    ) {
      throw new Error('No extra sets after match is decided');
    }
  });
  return parsed;
}

function summarize(detail, rules = {}) {
  const { maxSets, regularPoints, decidingPoints } = resolveRules(rules);
  return detail.sets.reduce(
    (totals, set, index) => {
      const target = index === maxSets - 1 ? decidingPoints : regularPoints;
      const won = setWinner(set, target);
      if (won === 'a') totals.score_a += 1;
      if (won === 'b') totals.score_b += 1;
      return totals;
    },
    { score_a: 0, score_b: 0 },
  );
}

module.exports = { summarize, validateScore };
