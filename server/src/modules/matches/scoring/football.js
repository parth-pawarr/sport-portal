const { z } = require('zod');
const score = z
  .object({
    home_points: z.number().int().min(0),
    away_points: z.number().int().min(0),
  })
  .strict();
function validateScore(detail) {
  return score.parse(detail);
}
function summarize(detail) {
  return { score_a: detail.home_points, score_b: detail.away_points };
}
module.exports = { validateScore, summarize };
