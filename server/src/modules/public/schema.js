const { z } = require('zod');

const id = z.coerce.number().int().positive();
const empty = z.object({});
const list = z.object({
  body: empty,
  params: empty,
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(1000)
      .default(20)
      .transform((size) => Math.min(size, 50)),
    sport_id: id.optional(),
    sport: z.string().trim().max(80).optional(),
    status: z.enum(['published', 'ongoing', 'completed']).optional(),
    search: z.string().trim().max(100).default(''),
  }),
});
const venues = z.object({ body: empty, params: empty, query: empty });
function detail() {
  return z.object({ body: empty, params: z.object({ id }), query: empty });
}

module.exports = {
  listSchema: list,
  detailSchema: detail(),
  teamSchema: detail(),
  fixturesSchema: detail(),
  matchSchema: detail(),
  liveMatchesSchema: venues,
  venuesSchema: venues,
};
