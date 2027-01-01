# SPEC: K.K. Wagh Smart Sports Management and Tournament Portal

Version 1 specification. Source: XMEGA Software Development Requirement Document v1.0 ("the requirement document", RD). Section numbers like §4.5 refer to it.

Requirement IDs (FR-01 to FR-13, NFR, QA, DL) are mapped to RD sections, modules and milestones in section 11.

Labels used below: **[RD]** stated in the requirement document, **[OK]** approved by the coordinator in reply, **[A]** assumption awaiting approval. Nothing marked [A] may be treated as a requirement.

## 1. Purpose

A web portal that digitizes sports administration at the institute: player registration, teams, tournaments, automatic fixtures, scheduling, venues, live scores, points tables, player analytics, certificates, reports and notifications. [RD §1]

## 2. Roles

| Role               | Can do                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Admin              | Everything: players, sports, teams, tournaments, schedules, venues, scores, certificates, reports [RD §3.1]       |
| Sports Coordinator | Manage tournament information, schedules, venue allocation, scores and results [RD §3.4]. Exact limits: [A]       |
| Student / Player   | Register, view own profile and team, tournaments, schedules, results, own performance and notifications [RD §3.2] |
| Viewer             | View published tournaments, teams, schedules, live scores, points tables [RD §3.3]. Browsing without login: [A]   |

## 3. Core user flow

The overall workflow is fixed by RD §7. Each step has one owner.

| #   | Step                     | Actor               | Result                                                               |
| --- | ------------------------ | ------------------- | -------------------------------------------------------------------- |
| 1   | Player registration      | Player              | Account and player profile created                                   |
| 2   | Team formation           | Admin               | Team with sport, members, captain                                    |
| 3   | Tournament creation      | Admin / Coordinator | Draft tournament with sport, dates, venues, rules, format            |
| 4   | Fixture generation       | System              | Matches created for the chosen format, then tournament published     |
| 5   | Match scheduling         | Coordinator         | Date and time per match                                              |
| 6   | Venue allocation         | Coordinator         | Venue per match, no double booking                                   |
| 7   | Live score updates       | Coordinator         | Score and status visible to everyone within seconds                  |
| 8   | Points table calculation | System              | Standings recalculated when a result is declared                     |
| 9   | Result declaration       | Coordinator         | Final result locked, winner set                                      |
| 10  | Performance analytics    | System              | Player statistics and dashboards updated                             |
| 11  | Certificate generation   | Admin               | PDF certificates for participants, champions, outstanding performers |
| 12  | Report generation        | Admin               | Tournament, match, player and team reports                           |

Announcements and email notifications run alongside steps 3 to 9 [RD §4.10].

## 4. Tech stack

| Layer             | Choice                                                                                                  | Status                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Frontend          | React 18, Vite, Tailwind CSS 3.x, React Router, Axios, React Hook Form with Zod, Recharts               | React and Tailwind [RD §6]; the rest [A] |
| Backend           | Node.js 26 LTS (fallback 24 LTS), Express 4.x, REST                                                     | Express [RD §6]; latest Node [OK]        |
| Database          | MySQL 9.7 LTS (fallback 8.4 LTS)                                                                        | Latest stable [OK]                       |
| ORM               | Sequelize 6.37.8 with mysql2, migrations and seeders                                                    | Sequelize [RD §6]; v7 is still alpha     |
| Auth and security | JWT, bcrypt, helmet, cors, express-rate-limit, Zod server validation                                    | [A]                                      |
| Email             | Nodemailer; provider Brevo (SMTP or HTTPS API depending on host)                                        | Nodemailer [RD §6]; provider [A]         |
| Files             | PDFKit (certificates, PDF reports), ExcelJS (Excel reports)                                             | [A]                                      |
| Jobs              | node-cron (backups, reminders)                                                                          | [A]                                      |
| Testing           | Vitest, React Testing Library, Supertest, Playwright                                                    | [A]                                      |
| Tools             | VS Code, Git, Docker (local MySQL), Postman, ESLint, Prettier                                           | IDE [RD §6]; rest [A]                    |
| Hosting           | Frontend on Vercel; backend and MySQL on one host that allows outbound email and MySQL (not chosen yet) | Alternatives allowed [OK]                |

Live scores use polling every 5 seconds in v1 [A]. Pin exact versions in `package-lock.json` when installing.

First-week checks before building on this stack: Sequelize 6 with mysql2 against MySQL 9.7; `bcrypt` native build on Node 26; the chosen host's outbound email rules.

## 5. Folder layout

```
xmega-sports-portal/
├── sports-portal/              working project (the only place code changes)
│   ├── SPEC.md  AGENT.md  DEVELOPMENT_PLAN.md  README.md
│   ├── .claude/skills/sports-portal-module/SKILL.md
│   ├── docker-compose.yml      local MySQL
│   ├── client/                 React app
│   │   └── src/
│   │       ├── app/            routes, providers, layout
│   │       ├── components/ui/  reusable buttons, tables, forms, modals
│   │       ├── features/<module>/   api.js, components/, pages/, hooks/, *.test.jsx
│   │       └── lib/            http client, auth helpers, formatters
│   ├── server/
│   │   ├── src/
│   │   │   ├── config/         env loading, constants
│   │   │   ├── db/             models/, migrations/, seeders/
│   │   │   ├── middleware/     auth, roles, validate, error handler
│   │   │   ├── modules/<module>/    routes.js, controller.js, service.js, schema.js, *.test.js
│   │   │   ├── jobs/           cron jobs
│   │   │   ├── utils/
│   │   │   └── app.js  server.js
│   │   └── .env.example
│   ├── e2e/                    Playwright tests
│   ├── scripts/                backup, restore, snapshot-milestone
│   └── docs/                   api.md, deployment.md, test-report.md
└── milestones/                 read-only snapshots, outside the working project
    ├── 50-percent/
    ├── 70-percent/
    └── 100-percent/
```

Modules (used for both `features/` and `modules/`): `auth`, `players`, `sports`, `teams`, `venues`, `tournaments`, `fixtures`, `matches`, `standings`, `analytics`, `announcements`, `certificates`, `reports`.

## 6. Data model

All tables use `id` primary keys, `created_at` and `updated_at`. Names are snake_case.

```mermaid
erDiagram
  users ||--o| players : has
  players }o--o{ sports : prefers
  sports ||--o{ teams : has
  teams }o--o{ players : members
  sports ||--o{ tournaments : has
  tournaments }o--o{ teams : enters
  tournaments }o--o{ venues : uses
  tournaments ||--o{ matches : has
  venues ||--o{ matches : hosts
  matches ||--o{ player_match_stats : records
  tournaments ||--o{ standings : ranks
  tournaments ||--o{ announcements : has
  users ||--o{ notifications : receives
  players ||--o{ certificates : earns
  players ||--o{ achievements : earns
```

| Table              | Key columns                                                                                                                                                                                                                                                                                                                                                                                                                                    | Constraints                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| users              | name, email, password_hash, role (admin, coordinator, player, viewer), status                                                                                                                                                                                                                                                                                                                                                                  | email unique                                                                                                       |
| players            | user_id, enrollment_no, department, year, phone                                                                                                                                                                                                                                                                                                                                                                                                | user_id and enrollment_no unique                                                                                   |
| sports             | name, scoring_type (cricket, football, volleyball, kabaddi), description, active                                                                                                                                                                                                                                                                                                                                                               | name unique                                                                                                        |
| player_sports      | player_id, sport_id                                                                                                                                                                                                                                                                                                                                                                                                                            | primary key on both                                                                                                |
| teams              | name, sport_id, captain_player_id                                                                                                                                                                                                                                                                                                                                                                                                              | name unique per sport; captain must be a member                                                                    |
| team_members       | team_id, player_id, sport_id                                                                                                                                                                                                                                                                                                                                                                                                                   | a player is in one team per sport [A]; unique on player_id and sport_id                                            |
| venues             | name, type (ground, court), location, notes, active                                                                                                                                                                                                                                                                                                                                                                                            | name unique; active venues only can be assigned to matches                                                         |
| tournaments        | name, sport_id, format (knockout, round_robin, groups_knockout), start_date, end_date, rules (JSON), status (draft, published, ongoing, completed), created_by                                                                                                                                                                                                                                                                                 | end_date not before start_date                                                                                     |
| tournament_teams   | tournament_id, team_id, seed, group_label                                                                                                                                                                                                                                                                                                                                                                                                      | team once per tournament; team sport equals tournament sport                                                       |
| tournament_venues  | tournament_id, venue_id                                                                                                                                                                                                                                                                                                                                                                                                                        | primary key on both                                                                                                |
| matches            | tournament_id, stage (group, knockout, round_robin), round, match_no, group_label, team_a_id, team_b_id, home_source, away_source, next_match_id, next_slot (home, away), scheduled_at, venue_id, status (scheduled, live, completed, abandoned, walkover, cancelled), score_a, score_b, detail (JSON; includes internal `schedule_settings` for request overrides), score_detail (JSON), decided_by, started_at, ended_at, status_reason, version, updated_by, winner_team_id, result_type (win, draw, tie, no_result, walkover), is_bye | unique on tournament_id and match_no; distinct teams; one venue per time slot; a team never in two matches at once |
| standings          | tournament_id, team_id, played, won, drawn, lost, points, score_for, score_against, rank                                                                                                                                                                                                                                                                                                                                                       | recalculated from matches; unique on tournament_id and team_id                                                     |
| player_match_stats | match_id, player_id, stats (JSON by sport)                                                                                                                                                                                                                                                                                                                                                                                                     | unique on match_id and player_id                                                                                   |
| achievements       | player_id, tournament_id, title, awarded_at                                                                                                                                                                                                                                                                                                                                                                                                    |                                                                                                                    |
| announcements      | tournament_id (optional), title, body, created_by                                                                                                                                                                                                                                                                                                                                                                                              |                                                                                                                    |
| notifications      | user_id, announcement_id (optional), message, read_at                                                                                                                                                                                                                                                                                                                                                                                          |                                                                                                                    |
| email_log          | user_id, to_email, subject, status, error                                                                                                                                                                                                                                                                                                                                                                                                      |                                                                                                                    |
| certificates       | certificate_no, player_id, tournament_id, type (participant, winner, runner_up, outstanding), issued_by                                                                                                                                                                                                                                                                                                                                        | unique on player_id, tournament_id, type                                                                           |
| audit_log          | user_id, action, entity, entity_id, old_value, new_value                                                                                                                                                                                                                                                                                                                                                                                       | written on score corrections and rule changes                                                                      |

Rule defaults for formats, points and tie-breaks are in the Tournament Rules Proposal and are stored in `tournaments.rules` [A until approved]. Scheduling defaults are `match_duration_minutes: 60`, `break_minutes_between_matches: 15`, and `team_rest_minutes: 60`; all three are editable snake_case rule values. Score-entry rules reuse existing keys: `cricket_overs_per_innings` (required before publishing cricket; scoring falls back to `20` if absent), `volleyball_sets_to_win: 3` (maximum sets = `(volleyball_sets_to_win * 2) - 1`), `volleyball_points_per_set: 25`, and `volleyball_deciding_set_points: 15`. Summary score columns map as: Football/Kabaddi → `score_a`/`score_b` = home/away points; Cricket → `score_a`/`score_b` = runs for `team_a_id`/`team_b_id` (full innings in `score_detail`); Volleyball → `score_a`/`score_b` = sets won by team A/team B (set points in `score_detail`).

## 7. API

REST under `/api/v1`, JSON only, errors as `{ "error": { "code", "message", "fields" } }`. Route groups match the modules: `/auth`, `/players`, `/sports`, `/teams`, `/venues`, `/tournaments`, `/tournaments/:id/fixtures`, `/tournaments/:id/schedule`, `/matches`, `/standings`, `/analytics`, `/announcements`, `/certificates`, `/reports`. Public read routes carry no auth; every other route requires a token and a role check.

## 8. Code rules

1. Keep files small: at most 200 lines, one responsibility each. Split before adding more.
2. Do not add a dependency without asking. List the package, why, and the alternative.
3. Always run `npm test` and `npm run lint` before finishing, and report the result.
4. Build only what this spec and the RD list. No extra features, and no removed or changed requirements, without approval [RD §12].
5. Every route validates input on the server with a Zod schema, whatever the client checks.
6. Every route checks the role. Default deny.
7. Business logic lives in `service.js`. Controllers only translate HTTP. Models hold no logic.
8. Multi-step writes (declaring a result and updating standings, generating fixtures) run in one database transaction.
9. Secrets and settings come from environment variables. Never commit `.env`. Never log passwords, tokens or full request bodies.
10. Use unique keys and checks so the database rejects duplicates, not only the code.
11. Reuse components in `components/ui` before writing new ones. Use one Tailwind design token set for a consistent design.
12. Each module gets tests with it: unit tests for services, Supertest for routes, one Playwright flow per milestone.
13. Never edit or delete anything in `milestones/`.
14. Ask the coordinator when a requirement is ambiguous; do not guess [RD §12].

## 9. Out of scope for version 1

**Excluded by the requirement document [RD §8]:** external sports platform integration, AI match predictions, professional live broadcasting, external payment gateway, native Android and iOS apps, QR-based registration, SMS integration.

**Also not built in v1 unless approved [A]:**

- Ball-by-ball or raid-by-raid commentary; live scoring is running totals plus key events
- Push notifications and in-app chat
- Social login and single sign-on
- Multiple institutions or multi-language support
- Team or player fees, sponsorship, ticketing
- Video, photo galleries and live streaming
- Automatic grading of players beyond recorded statistics
- Offline mode and installable app

## 10. Open items

Tournament rules approval, coordinator versus admin limits, whether Viewers need accounts, hosting choice and budget, report formats, and the 50%, 70% and 100% deadlines. Details in the requirements analysis document.

## 11. Requirement map

Every ID used in `DEVELOPMENT_PLAN.md` is defined here. The milestone column is the proposed plan, not an approved date.

| ID     | Requirement                                                                         | RD section  | Module        | Milestone                        |
| ------ | ----------------------------------------------------------------------------------- | ----------- | ------------- | -------------------------------- |
| FR-01  | Four roles, login, role-based access                                                | §3, §5.1    | auth          | 50%                              |
| FR-02  | Player registration, profile, contacts, sport preferences, team assignment          | §3.2, §4.1  | players       | 50%                              |
| FR-03  | Sports categories; cricket, football, volleyball, kabaddi                           | §4.2        | sports        | 50%                              |
| FR-04  | Teams, members, captains, sport link                                                | §4.3        | teams         | 50%                              |
| FR-05  | Tournament details, dates, venues, rules, publishing                                | §4.4        | tournaments   | 50%                              |
| FR-06  | Automatic fixtures, match dates and times                                           | §4.5        | fixtures      | 70%                              |
| FR-07  | Venues: add, maintain, allocate to tournaments and matches                          | §4.6        | venues        | 50% (tournaments), 70% (matches) |
| FR-08  | Match scores, status, live updates, results, history                                | §4.7        | matches       | 70%                              |
| FR-09  | Automatic points tables and rankings                                                | §4.8        | standings     | 70%                              |
| FR-10  | Player statistics, analytics dashboards, achievements                               | §4.9        | analytics     | 100%                             |
| FR-11  | Announcements, match information, email notifications                               | §3.2, §4.10 | announcements | 100%                             |
| FR-12  | Certificates for participants, champions, outstanding performers                    | §4.11       | certificates  | 100%                             |
| FR-13  | Tournament, match, result, player and team reports                                  | §4.12       | reports       | 100%                             |
| NFR-01 | Secure login, role control, password hashing, server validation, protected secrets  | §5.1        | all           | all                              |
| NFR-02 | Efficient queries, reasonable response time, consistent data                        | §5.2        | all           | all                              |
| NFR-03 | Chrome, Edge, Firefox; desktop, tablet, mobile                                      | §5.3, §5.4  | client        | all                              |
| NFR-04 | Backup and recovery                                                                 | §5.5        | scripts       | 100%                             |
| NFR-05 | Modular, reusable, maintainable code                                                | §5.6        | all           | all                              |
| QA-01  | Unit, integration, functional, validation, security, responsive, acceptance testing | §10         | all           | all                              |
| DL-01  | Source, database setup, deployable app, documentation, demonstration                | §11         | all           | 100%                             |
