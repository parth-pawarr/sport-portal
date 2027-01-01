const { z } = require('zod');

const id = z.coerce.number().int().positive();
const empty = z.object({});

const issueSchema = z.object({
  params: empty,
  query: empty,
  body: z
    .object({
      player_id: id,
      tournament_id: id,
      type: z.enum(['participant', 'winner', 'runner_up', 'outstanding']),
    })
    .strict(),
});

const listSchema = z.object({
  params: empty,
  query: z.object({
    tournament_id: id.optional(),
    player_id: id.optional(),
  }),
  body: empty,
});

const downloadSchema = z.object({
  params: z.object({ id }),
  query: empty,
  body: empty,
});

module.exports = { downloadSchema, issueSchema, listSchema };
