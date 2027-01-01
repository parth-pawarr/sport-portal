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
module.exports = {
  cancelSchema: statusSchema,
  getSchema,
  scoreSchema,
  startSchema,
  abandonSchema: statusSchema,
};
