const { z } = require('zod');
const id = z.coerce.number().int().positive();
const empty = z.object({});
const matchParams = z.object({ matchId: id });
const reason = z.string().trim().min(3).max(500);
const getSchema = z.object({ params: matchParams, query: empty, body: empty });
const startSchema = getSchema;
const scoreSchema = z.object({
  params: matchParams,
  query: empty,
  body: z
    .object({
      score_detail: z.unknown(),
      expected_version: z.number().int().min(0),
    })
    .strict(),
});
const statusSchema = z.object({
  params: matchParams,
  query: empty,
  body: z.object({ reason }).strict(),
});
const decider = z.enum(['regular', 'penalties', 'super_over', 'golden_raid']);
const completeSchema = z.object({
  params: matchParams,
  query: empty,
  body: z
    .object({
      decided_by: decider,
      score_detail: z.unknown().optional(),
      winner_team_id: id.optional(),
    })
    .strict(),
});
const walkoverSchema = z.object({
  params: matchParams,
  query: empty,
  body: z.object({ winner_team_id: id, reason }).strict(),
});
const correctSchema = z.object({
  params: matchParams,
  query: empty,
  body: z
    .object({
      score_detail: z.unknown(),
      decided_by: decider,
      winner_team_id: id.optional(),
      reason,
    })
    .strict(),
});
module.exports = {
  cancelSchema: statusSchema,
  completeSchema,
  correctSchema,
  getSchema,
  scoreSchema,
  startSchema,
  abandonSchema: statusSchema,
  walkoverSchema,
};
