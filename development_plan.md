# Development Plan

Plan for the K.K. Wagh Smart Sports Management and Tournament Portal. Scope comes from the requirement document (RD) and `SPEC.md`. FR numbers (FR-01 to FR-13) are from the requirements analysis document.

**No deadlines have been given.** The week numbers below are a planning assumption of 10 weeks for one developer; scale them once the real dates for 50%, 70%, 100% and the demonstration are known.

## Milestone definitions (proposed)

Percent is measured by functional requirements complete and tested: 6 of 13 is about 46% (called 50%), 9 of 13 is about 69% (called 70%), 13 of 13 is 100%.

| Milestone | Requirements complete | Weeks | Exit check |
| --- | --- | --- | --- |
| 50% | FR-01 roles and login, FR-02 players, FR-03 sports, FR-04 teams, FR-05 tournaments, FR-07 venues (add, maintain, allocate to tournaments) | 1 to 4 | Admin can register players, build teams, create and publish a tournament; all tests pass |
| 70% | FR-06 fixtures and scheduling, FR-07 venues per match, FR-08 matches and live scores, FR-09 points tables | 5 to 7 | A full tournament runs from fixtures to declared results with a correct points table |
| 100% | FR-10 analytics, FR-11 announcements and email, FR-12 certificates, FR-13 reports, all testing, documentation, deployment | 8 to 10 | Every RD requirement implemented and tested; deployed; demo ready |

Each milestone is saved with `scripts/snapshot-milestone.sh` into its own folder under `milestones/` and is never overwritten or deleted.

## Phase 0: setup and checks (week 1)

| Task | Output |
| --- | --- |
| Create repo, folder layout, ESLint, Prettier, scripts | Layout from SPEC section 5 |
| `docker-compose.yml` with MySQL 9.7 | Local database runs |
| Check Sequelize 6 and mysql2 on MySQL 9.7 and Node 26 | Pass, or fall back to MySQL 8.4 or Node 24 |
| Check `bcrypt` on Node 26 | Pass, or switch to `bcryptjs` after asking |
| Shared pieces: error handler, validate and role middleware, http client, UI kit, design tokens | Reused by every module |
| Write `snapshot-milestone.sh` | Refuses to overwrite, makes copy read-only |
| Choose host for API and MySQL; confirm outbound email | Decision recorded in `docs/deployment.md` |

## Phase 1: foundations (weeks 2 to 4, ends at 50%)

| ID | Task | Requirement |
| --- | --- | --- |
| T-101 | Auth: register, login, JWT, password hashing, roles, protected routes | FR-01, NFR-01 |
| T-102 | Player profile: personal info, contacts, sport preferences, view and update | FR-02 |
| T-103 | Sports categories with the four sports seeded | FR-03 |
| T-104 | Teams: create, members, captain, sport link, one team per sport per player | FR-04 |
| T-105 | Venues: add grounds and courts, maintain details | FR-07 |
| T-106 | Tournaments: create, update, dates, venues, rules, publish | FR-05 |
| T-107 | Role-based navigation and public (Viewer) pages | FR-01 |
| T-108 | Tests for T-101 to T-107, then 50% snapshot | QA-01 |

## Phase 2: competition engine (weeks 5 to 7, ends at 70%)

| ID | Task | Requirement |
| --- | --- | --- |
| T-201 | Fixture generator: knockout with byes, round robin, groups plus knockout | FR-06 |
| T-202 | Scheduling: date and time per match, clash checks for teams and venues | FR-06, FR-07 |
| T-203 | Match management: status, score entry, correction with audit log | FR-08 |
| T-204 | Live scores: polling endpoint and live page | FR-08 |
| T-205 | Result declaration and match history | FR-08 |
| T-206 | Points table engine: points, tie-breaks, rank, recalculation in one transaction | FR-09 |
| T-207 | Tests, including worked examples for every tie-break rule, then 70% snapshot | QA-01 |

Phase 2 depends on the coordinator approving the tournament rules. Without approval, the Tournament Rules Proposal defaults are used and kept editable.

## Phase 3: completion (weeks 8 to 10, ends at 100%)

| ID | Task | Requirement |
| --- | --- | --- |
| T-301 | Player statistics entry, performance dashboards, achievements | FR-10 |
| T-302 | Announcements, in-portal notifications, email through Nodemailer, email log | FR-11 |
| T-303 | Certificates: winners, participants, outstanding performers, PDF | FR-12 |
| T-304 | Reports: tournament, match and result, player and team; PDF and Excel | FR-13 |
| T-305 | Backup and restore scripts, tested restore | NFR-04 |
| T-306 | Security, validation and responsive testing; Chrome, Edge, Firefox checks | NFR-01, NFR-03 |
| T-307 | User acceptance testing with the coordinator | QA-01 |
| T-308 | Technical documentation, deployment, demo script | DL-01 |
| T-309 | Final snapshot and demonstration | DL-01 |

## Testing plan (RD §10)

| Activity | How |
| --- | --- |
| Unit | Vitest on services: fixtures, points, tie-breaks, permissions |
| Integration | Supertest on every route with a real test database |
| Functional | Playwright: registration to certificate, one flow per milestone |
| Input validation | Invalid and boundary inputs on every form and route |
| Security | Role bypass attempts, token tampering, SQL injection strings, rate limiting, secrets not exposed |
| Responsive | Playwright at phone, tablet and desktop sizes; manual check in Chrome, Edge, Firefox |
| User acceptance | Coordinator runs a sample tournament and signs off |

## Risks

| Risk | Mitigation |
| --- | --- |
| Tournament rules not approved | Use editable defaults; keep rules in data, not code |
| Chosen host blocks email or lacks MySQL | Decide in week 1; use Brevo over HTTPS if SMTP is blocked |
| Package incompatible with Node 26 or MySQL 9.7 | Week 1 checks; fall back to Node 24 or MySQL 8.4 |
| Live scoring depth larger than assumed | Confirm before phase 2; v1 keeps running totals and key events |
| Fixture or points bugs | Worked-example tests; transactional recalculation |
| Missing deadlines | Ask the coordinator now; re-scale weeks |

## Communication

The RD asks for regular progress reports. Send a short update each week: done, next, blockers, and any proposed change to scope.