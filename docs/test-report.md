# T-108 verification report: 50% milestone

Run on branch `feat/t-108-testing-50`. No snapshot was created.

| Step | Result |
| --- | --- |
| 1. Server tests and lint | Pass: 18 files, 98 tests; ESLint clean. |
| 1. Client tests and lint | Pass: 15 files, 23 tests; ESLint clean. `npm run build` also passes. |
| 2. Playwright flow | Incomplete. The first harness attempt used port 3000 and could accept a pre-existing API; that harness bug was fixed in `8bf3efc` to use port 33307 and confirm its own startup. An Edge run reached the public detail page, which showed 404, before the profile fix; it has not completed a clean rerun after both fixes. Chromium and Firefox runtime installation did not complete, so those projects could not run. The final guarded Edge run was interrupted without a result. No claim of a passing cross-browser flow. |
| 3. Protected-route matrix | Pass: 37 protected routes are table-driven; completeness compares the table to registered routes; 38 tests pass across missing, invalid, expired and role tokens. |
| 4. Security checks | Pass in focused tests: SQL injection values across search/filter parameters, registration role ignored, public response sensitive-field checks, Helmet, CORS, and password/token log checks. Existing route tests cover login and public 429 thresholds. |
| 5. Validation boundaries | Pass: 11 table cases cover create/update boundaries, including empty, overlong, wrong-type, negative and invalid-date inputs where applicable. |
| 6. Clean checkout | Not completed. README setup instructions were added, but a fresh clone/install/migrate/seed/test/lint/build verification remains outstanding. |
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

## Verification limits

The end-to-end flow and clean checkout remain incomplete. Chromium and Firefox
downloads reached 100% but browser installation stalled during extraction in
this environment. Edge reached the public detail step and saw a 404 before the
profile fix; the guarded rerun did not complete. Stage B has not started.
