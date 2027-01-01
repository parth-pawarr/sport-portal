const { z } = require('zod');

const reportSchema = z.object({
  params: z.object({
    type: z.enum(['tournaments', 'matches', 'players', 'teams']),
  }),
  query: z.object({
    format: z.enum(['json', 'pdf', 'xlsx']).default('json'),
    tournament_id: z.coerce.number().int().positive().optional(),
  }),
  body: z.object({}),
});

module.exports = { reportSchema };
