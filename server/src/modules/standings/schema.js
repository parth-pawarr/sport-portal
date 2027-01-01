const { z } = require('zod');

const id = z.coerce.number().int().positive();
const empty = z.object({});

const tournamentParams = z.object({ id });

module.exports = {
  getSchema: z.object({ params: tournamentParams, query: empty, body: empty }),
  recalculateSchema: z.object({
    params: tournamentParams,
    query: empty,
    body: empty,
  }),
};
