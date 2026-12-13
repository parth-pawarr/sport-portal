# AGENT.md

Instructions for any AI coding agent (or new developer) working on the K.K. Wagh Smart Sports Management and Tournament Portal. This file can be renamed `AGENTS.md` or `CLAUDE.md` if your tool expects that name.

## Read first

1. `SPEC.md` is the source of truth for flow, stack, data model, folders and scope.
2. `DEVELOPMENT_PLAN.md` says which milestone is current and what belongs in it.
3. `.claude/skills/sports-portal-module/SKILL.md` is the step-by-step recipe for any module.

If a request conflicts with `SPEC.md` or the requirement document, stop and ask. Do not resolve it by guessing.

## Project in one paragraph

A React 18 and Tailwind 3 frontend (`client/`) talks to a Node.js and Express 4 REST API (`server/`) backed by MySQL through Sequelize 6. Four roles: Admin, Sports Coordinator, Student/Player, Viewer. Four sports: cricket, football, volleyball, kabaddi.

## Commands

These scripts must exist in each package's `package.json`. If one is missing, add it and say so.

| Task | Command |
| --- | --- |
| Start local MySQL | `docker compose up -d` |
| Run API | `cd server && npm run dev` |
| Run client | `cd client && npm run dev` |
| Migrate database | `cd server && npm run db:migrate` |
| Seed demo data | `cd server && npm run db:seed` |
| Tests | `npm test` in `server/` and in `client/` |
| Lint | `npm run lint` in `server/` and in `client/` |
| End-to-end tests | `cd e2e && npx playwright test` |

## Rules

1. **Keep files small.** At most 200 lines and one responsibility per file. Split before it grows.
2. **No new dependencies without asking.** Name the package, the reason and one alternative, then wait.
3. **Always run the tests before finishing.** Run `npm test` and `npm run lint` in every package you changed. Report what passed and what failed. Never claim success without running them.
4. **Stay in scope.** Build only what `SPEC.md` lists. Items in its "Out of scope" section are not to be started. Do not add, remove or change a requirement without approval.
5. **Server-side validation on every route**, using a Zod schema in the module's `schema.js`.
6. **Role check on every protected route.** Default deny.
7. **Logic in services.** Controllers only translate HTTP. Models hold no logic.
8. **Transactions** for any write that touches more than one table.
9. **No secrets in code or logs.** Use environment variables; keep `.env.example` current; never commit `.env`.
10. **Prevent duplicates in the database** with unique keys, not only in code.
11. **Reuse before writing.** Check `client/src/components/ui` first. Keep one consistent design.
12. **Do not touch `../milestones/`.** Those snapshots are read-only history.
13. **Do not break working features.** Run the full test suite, not only the new tests, before finishing.
14. **Small, focused commits** with messages like `feat(teams): assign captain`.

## Definition of done

- The feature works end to end: database, API, screen.
- Validation and error messages exist on both client and server.
- New tests cover the happy path, a validation failure, and a permission failure.
- `npm test` and `npm run lint` pass in every package changed.
- `docs/api.md` lists any new or changed endpoint.
- No file over 200 lines, no new dependency without approval, no leftover debug logging.

## When unsure

Ask a short question and give your default. Examples: unclear role permissions, tournament rules not in `SPEC.md`, a library that would save time. The requirement document (§12) requires ambiguities to be discussed before implementation.

## How to report back

End each task with: what changed, which files, test and lint results, anything you did not do, and one suggested next step.