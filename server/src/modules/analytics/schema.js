const { z } = require('zod');

const id = z.coerce.number().int().positive();
const empty = z.object({});

const recordStatsSchema = z.object({
  params: z.object({ matchId: id }),
  query: empty,
  body: z
    .object({
      player_id: id,
      stats: z.record(z.string().min(1), z.number().min(0)),
    })
    .strict(),
});

const awardAchievementSchema = z.object({
  params: empty,
  query: empty,
  body: z
    .object({
      player_id: id,
      tournament_id: id,
      title: z.string().trim().min(2).max(150),
    })
    .strict(),
});

const playerAnalyticsSchema = z.object({
  params: z.object({ playerId: id }),
  query: empty,
  body: empty,
});

const tournamentAnalyticsSchema = z.object({
  params: z.object({ tournamentId: id }),
  query: empty,
  body: empty,
});

const meSchema = z.object({ params: empty, query: empty, body: empty });

module.exports = {
  awardAchievementSchema,
  meSchema,
  playerAnalyticsSchema,
  recordStatsSchema,
  tournamentAnalyticsSchema,
};
