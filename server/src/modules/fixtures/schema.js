const { z } = require('zod');

const noQuery = z.object({});
const noBody = z.object({});
const idParams = z.object({ id: z.coerce.number().int().positive() });
const format = z.enum(['knockout', 'round_robin', 'groups_knockout']);

const listSchema = z.object({ body: noBody, params: idParams, query: noQuery });
const generateSchema = z.object({
  params: idParams,
  query: noQuery,
  body: z.object({
    format: format.optional(),
    seed: z.union([z.string().max(100), z.number().int()]).optional(),
    regenerate: z.boolean().optional(),
  }),
});

module.exports = { generateSchema, listSchema };
