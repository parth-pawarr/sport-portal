const { z } = require('zod');

const inningsSchema = z
  .object({
    team_id: z.number().int().positive(),
    runs: z.number().int().min(0),
    wickets: z.number().int().min(0).max(10),
    overs: z.union([z.string(), z.number()]),
    balls: z.number().int().min(0).max(5).optional(),
  })
  .strict();

function oversValue(value, balls) {
  const text = String(value).trim();
  if (!/^\d+(?:\.[0-5])?$/.test(text)) return null;
  const [whole, extra = '0'] = text.split('.');
  if (balls !== undefined && Number(extra) !== balls) return null;
  return Number(whole) + Number(extra) / 6;
}

function validateScore(detail, rules = {}) {
  const parsed = z
    .object({ innings: z.array(inningsSchema).min(1).max(2) })
    .strict()
    .parse(detail);
  const maximum = rules?.cricket_overs_per_innings ?? 20;
  for (const innings of parsed.innings) {
    const overs = oversValue(innings.overs, innings.balls);
    if (overs === null || overs > maximum) {
      throw new Error('Invalid cricket overs notation or limit');
    }
  }
  if (
    new Set(parsed.innings.map((row) => row.team_id)).size !==
    parsed.innings.length
  ) {
    throw new Error('Each innings must belong to a different team');
  }
  return parsed;
}

function summarize(detail) {
  return {
    score_a: detail.innings[0]?.runs ?? 0,
    score_b: detail.innings[1]?.runs ?? 0,
  };
}

module.exports = { oversValue, summarize, validateScore };
