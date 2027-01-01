# K.K. Wagh Sports Portal

React 18 client and Express 4 API for institute sports administration. The API
uses Sequelize 6 and MySQL 9.7. All Phase 1–3 modules (auth, players, sports,
teams, venues, tournaments, fixtures, scheduling, live match scoring, standings,
analytics, announcements, PDF certificates, PDF/Excel reports, and backup/restore)
are implemented.

## Requirements

- Node.js 26 and npm
- Docker Desktop with its Linux container engine running
- Chromium and Firefox for browser tests (install with `npx playwright install chromium firefox` from `e2e/`)

## Clean setup on Windows PowerShell

1. Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` (at least
   32 characters), `DB_NAME=sports_portal_test`, `DB_USER=portal_test`,
   `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD` (the same value used by Docker Compose),
   and a unique demo admin email and password (12–72 bytes). Keep `.env` local.
2. Install each package from its lockfile: run `npm ci` in `server/`, `client/`
   and `e2e/`.
3. Start MySQL with `docker compose up -d` from the repository root.
4. From `e2e/`, run `npm run db:reset`. It creates the dedicated empty test
   database, migrates it and seeds the administrator and sports.
5. Run `npm test` and `npm run lint` in `server/` and `client/`. Run `npm run
   build` in `client/`. Run `npm test` in `e2e/` for browser flows.

For local development, use a separate database named `sports_portal` and run
the migrations and seeders from `server/`. Start the API with `npm run dev` in
`server/` and the client with `npm run dev` in `client/`.

## Tests

The reset script refuses to run unless `DB_NAME=sports_portal_test`; it drops
and recreates only that schema. Never point it at the development database.

## Project guides

Read `SPEC.md`, `DEVELOPMENT_PLAN.md`, and `skill.md` before changing modules.
API routes are documented in `docs/api.md`.
