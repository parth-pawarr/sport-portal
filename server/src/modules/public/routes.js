const express = require('express');
const { rateLimit, MemoryStore } = require('express-rate-limit');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createPublicRouter() {
  const router = express.Router();
  router.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 60,
      store: new MemoryStore(),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: {
        error: {
          code: 'PUBLIC_RATE_LIMITED',
          message: 'Too many public requests',
          fields: {},
        },
      },
    }),
  );
  router.get(
    '/tournaments',
    validate(schema.listSchema),
    controller.listTournaments,
  );
  router.get(
    '/tournaments/:id/fixtures',
    validate(schema.fixturesSchema),
    controller.getFixtures,
  );
  router.get(
    '/tournaments/:id/standings',
    validate(schema.detailSchema),
    controller.getStandings,
  );
  router.get(
    '/tournaments/:id',
    validate(schema.detailSchema),
    controller.getTournament,
  );
  router.get('/teams/:id', validate(schema.teamSchema), controller.getTeam);
  router.get('/venues', validate(schema.venuesSchema), controller.listVenues);
  router.get(
    '/matches/live',
    validate(schema.liveMatchesSchema),
    controller.listLiveMatches,
  );
  router.get('/matches/:id', validate(schema.matchSchema), controller.getMatch);
  return router;
}

module.exports = { createPublicRouter };
