---
name: sports-portal-module
description: Use when adding or changing a feature module (players, teams, tournaments, matches, standings, certificates and so on) in the K.K. Wagh Sports Portal. Gives the build order, file templates and checks, and the milestone snapshot procedure.
---

# Sports Portal: build a module

Follow this order every time. Read `SPEC.md` and `AGENT.md` first. Module names are in SPEC section 5; table names are in SPEC section 6.

## 1. Confirm scope

- Find the requirement in the requirement document (for example §4.3 Team Management) and the milestone in `DEVELOPMENT_PLAN.md`.
- If the feature is in SPEC "Out of scope", or is not in the requirement document, stop and ask.
- If a rule is unclear (permissions, scoring, tie-breaks), ask before coding.

## 2. Database

- Add a Sequelize migration in `server/src/db/migrations/` with a timestamped name. Never edit a migration that has run; add a new one.
- Add or update the model in `server/src/db/models/`.
- Put uniqueness and foreign keys in the migration (see SPEC section 6 constraints).
- Add demo rows to a seeder only if screens need them.

## 3. Server module

Create `server/src/modules/<module>/` with these files, each under 200 lines:

| File | Job |
| --- | --- |
| `schema.js` | Zod schemas for body, params and query |
| `service.js` | Business rules and database calls; use a transaction for multi-table writes |
| `controller.js` | Read the request, call the service, send the response |
| `routes.js` | Paths, `authenticate`, `requireRole(...)`, `validate(schema)` |
| `<module>.test.js` | Service tests and Supertest route tests |

Route pattern:

```js
router.post(
  '/',
  authenticate,
  requireRole('admin', 'coordinator'),
  validate(createTeamSchema),
  controller.create
);
```

Error pattern: throw `new AppError(409, 'TEAM_EXISTS', 'A team with this name already exists for this sport')`. The shared error handler formats it.

Register the router in `server/src/app.js` under `/api/v1/<module>`.

## 4. Client feature

Create `client/src/features/<module>/` with `api.js`, `components/`, `pages/`, `hooks/` and tests.

- All calls go through `lib/http`, never raw `fetch` in components.
- Forms use React Hook Form with the same rules as the server schema, and show server errors under the right field.
- Build screens from `components/ui`. Support phone, tablet and desktop widths.
- Show loading, empty and error states on every list and form.
- Hide actions the role cannot use, but never rely on hiding for security.

## 5. Tests

Write them with the code, not after.

- Service: happy path, duplicate, invalid input.
- Route: success, 400 validation error, 401 no token, 403 wrong role.
- Client: form validation and one render test per page.
- Add or extend a Playwright flow once per milestone.

## 6. Finish

1. Run `npm test` and `npm run lint` in `server/` and `client/`. Fix failures.
2. Update `docs/api.md` for any endpoint changed.
3. Check no file is over 200 lines and no dependency was added without approval.
4. Report: changes, files, test and lint results, what was left out, next step.

## Special modules

- **fixtures:** generate matches only from the tournament's stored `rules` and format. Use the circle method for round robin; add byes for knockout. Never double-book a team or a venue. Wrap generation in one transaction, and refuse to regenerate once any match has a result.
- **standings:** compute from completed matches only, using the points and tie-break order stored in `tournaments.rules`. Recalculate inside the same transaction that declares or corrects a result. Write a row to `audit_log` on correction.
- **certificates:** one certificate per player, tournament and type (unique key). Number them with a sequence. Generate PDFs with PDFKit.
- **notifications:** send email through the notification service only, never directly from other modules. Record every attempt in `email_log`. A failed email must not fail the main request.

## Milestone snapshot (only when told a milestone is complete)

1. All tests and lint pass; the app runs from a clean checkout.
2. Run `scripts/snapshot-milestone.sh <50-percent|70-percent|100-percent>`.
3. The script copies the project (without `node_modules` and `.env`) to `../milestones/<name>/`, refuses if that folder exists, then makes it read-only.
4. Tag the commit `milestone-<name>`.
5. Never edit, overwrite or delete an earlier snapshot.