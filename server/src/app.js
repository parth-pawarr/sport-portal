const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { getConfig } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');
const { createAuthRouter } = require('./modules/auth/routes');
const { createPlayersRouter } = require('./modules/players/routes');
const { createSportsRouter } = require('./modules/sports/routes');
const { createTeamsRouter } = require('./modules/teams/routes');
const { createVenuesRouter } = require('./modules/venues/routes');
const { createTournamentsRouter } = require('./modules/tournaments/routes');
const { createFixturesRouter } = require('./modules/fixtures/routes');
const { createSchedulingRouter } = require('./modules/scheduling/routes');
const { createStandingsRouter } = require('./modules/standings/routes');
const { createAnalyticsRouter } = require('./modules/analytics/routes');
const { createAnnouncementsRouter } = require('./modules/announcements/routes');
const { createCertificatesRouter } = require('./modules/certificates/routes');
const { createReportsRouter } = require('./modules/reports/routes');
const { createMatchesRouter } = require('./modules/matches/routes');
const { createPublicRouter } = require('./modules/public/routes');

function createApp(env = process.env) {
  const config = getConfig(env);
  if (!config.clientOrigin || config.clientOrigin === '*') {
    throw new Error('A single client origin is required');
  }
  const app = express();
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) =>
        callback(null, origin === config.clientOrigin),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '20kb' }));
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/v1/auth', createAuthRouter());
  app.use('/api/v1/players', createPlayersRouter());
  app.use('/api/v1/sports', createSportsRouter());
  app.use('/api/v1/teams', createTeamsRouter());
  app.use('/api/v1/venues', createVenuesRouter());
  app.use('/api/v1/tournaments', createTournamentsRouter());
  app.use('/api/v1/tournaments', createFixturesRouter());
  app.use('/api/v1/tournaments', createStandingsRouter());
  app.use('/api/v1', createSchedulingRouter());
  app.use('/api/v1/matches', createMatchesRouter());
  app.use('/api/v1/analytics', createAnalyticsRouter());
  app.use('/api/v1/announcements', createAnnouncementsRouter());
  app.use('/api/v1/certificates', createCertificatesRouter());
  app.use('/api/v1/reports', createReportsRouter());
  app.use('/api/v1/public', createPublicRouter());
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
