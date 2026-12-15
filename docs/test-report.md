# T-108 verification report: 50% milestone

Run on branch `feat/t-108-testing-50`. No snapshot was created.

| Step | Result |
| --- | --- |
| 1. Server tests and lint | Pass: 18 files, 98 tests; ESLint clean. |
| 1. Client tests and lint | Pass: 15 files, 23 tests; ESLint clean. `npm run build` also passes. |
| 2. Playwright flow | Skipped on the user's later instruction. Earlier Edge attempts exposed and led to fixes for profile state, route collisions and the player-search label, but the full flow did not pass. Chromium and Firefox runtime installation stalled during extraction. The requested cross-browser and viewport matrix is not verified. |
| 3. Protected-route matrix | Pass: 37 protected routes are table-driven; completeness compares the table to registered routes; 38 tests pass across missing, invalid, expired and role tokens. |
| 4. Security checks | Pass in focused tests: SQL injection values across search/filter parameters, registration role ignored, public response sensitive-field checks, Helmet, CORS, and password/token log checks. Existing route tests cover login and public 429 thresholds. |
| 5. Validation boundaries | Pass: 11 table cases cover create/update boundaries, including empty, overlong, wrong-type, negative and invalid-date inputs where applicable. |
| 6. Clean checkout | Pass for the requested non-browser steps. A fresh clone used only its copied `server/.env.example` with test values; `npm ci` passed in all three packages, `sports_portal_test` was created empty, migrated and seeded, server passed 18 files/98 tests and lint, client passed 15 files/23 tests and lint, and the client build passed. The browser run was skipped per the user's instruction. |
| 7. Production dependency audits | Server: 2 moderate findings; client: 0; e2e: 0. See audit details below. |
| 8. Documentation | API endpoint index and 50% requirement status are recorded in `docs/api.md` and `docs/requirements-status.md`. |

## Audit findings

`npm audit --omit=dev` reports `uuid` below 11.1.1 for a missing buffer bounds
check in v3/v5/v6. The vulnerable dependency is reached through `sequelize`.
Audit reports two moderate vulnerabilities for this finding and offers only a
forced Sequelize downgrade as an automatic fix, so no dependency change was
made. Client and e2e report no vulnerabilities.

## Bugs fixed during verification

- `6d4a261 fix(public): wrap route schemas in Zod` fixes public detail and
  venue routes returning 500 because route schemas were plain objects.
- `1a3388b fix(client): add production build script` adds the missing build
  command required for clean setup verification.
- `8bf3efc fix(e2e): isolate API port from local server` prevents the browser
  harness from mistaking another process on port 3000 for its own test API.
- `27dff17 fix(players): show preferences after profile creation` transitions
  the profile page to ready after profile creation, exposing sport preferences.
- `ef41038 fix(teams): disambiguate public detail route` sends staff to the
  team management view while keeping public team details on the shared URL.
- `f00367b fix(teams): associate player search label` links the player search
  label to its input so assistive technology and browser tests can find it.
- `f7c155f fix(client): sync lockfile for clean installs` fixes `npm ci`
  failing due to the client lockfile missing existing transitive dependencies.
- `255bc3c fix(server): load env for database tests` makes `npm test` load the
  local test database settings without requiring shell-specific environment
  setup.
- `aabb5a3 fix(public): route staff to management screens` resolves overlapping
  public and staff routes for venues and tournaments.

## Verification limits

The cross-browser end-to-end flow was not completed, as later requested. The
first harness attempt made an invalid login request to a pre-existing API on
port 3000 and stopped before registration or writes; later attempts used the
isolated test API port, with an explicit guard blocking other API origins. The
clean checkout's server/client install and verification passed. Stage B can
proceed only with this browser-verification limitation recorded.
