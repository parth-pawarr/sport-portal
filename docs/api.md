# API

The REST API uses the `/api/v1` prefix and error shape defined in `spec.md`.
`GET /health` returns `{ "status": "ok" }`.

## Public pages

These read routes require no token and have a stricter limit of 60 requests per
IP per 15 minutes. Every response uses a public field whitelist.

| Method | Endpoint                         | Purpose                                                                                                                                                       |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/v1/public/tournaments`     | List published, ongoing and completed tournaments; filter by `sport` (name), `sport_id`, `status` and `search`; paginate with `page` and `limit` (maximum 50) |
| GET    | `/api/v1/public/tournaments/:id` | Read a visible tournament, venue names, entered team names and ids for team links, and points/tie-break summary; drafts and unknown ids both return 404       |
| GET    | `/api/v1/public/teams/:id`       | Read a team only when entered in a visible tournament; includes member names only                                                                             |
| GET    | `/api/v1/public/venues`          | List venue name, type and location                                                                                                                            |
| GET    | `/api/v1/public/matches/live`    | List currently `live` matches in visible tournaments (`Cache-Control: no-store`, public fields only)                                                          |
| GET    | `/api/v1/public/tournaments/:id/standings` | Read ranked standings for a visible tournament |
| GET    | `/api/v1/tournaments/:id/standings`        | Authenticated; read ranked standings (hides draft tournaments from non-staff) |
| POST   | `/api/v1/tournaments/:id/standings/recalculate` | Admin, Coordinator; recompute standings from completed/walkover matches |
| GET    | `/api/v1/analytics/me`                     | Player; read own aggregated stats and achievements |
| GET    | `/api/v1/analytics/players/:playerId`      | Any active role; read player stats and achievements |
| GET    | `/api/v1/analytics/tournaments/:tournamentId` | Any active role; read tournament match counts and achievements |
| POST   | `/api/v1/analytics/matches/:matchId/stats` | Admin, Coordinator; record/update player match stats (`live`/`completed`) |
| POST   | `/api/v1/analytics/achievements`           | Admin, Coordinator; award achievement to a player |
| GET    | `/api/v1/announcements`                    | Any active role; list announcements (optional `tournament_id`, `limit`) |
| POST   | `/api/v1/announcements`                    | Admin, Coordinator; create announcement, notify recipients, attempt email |
| GET    | `/api/v1/announcements/notifications/me`   | Any active role; list own notifications |
| PATCH  | `/api/v1/announcements/notifications/:id/read` | Owner; mark notification as read |
| GET    | `/api/v1/announcements/email-log`          | Admin; inspect email delivery log |
| GET    | `/api/v1/certificates`                     | Admin (all) or Player (own); list issued certificates |
| POST   | `/api/v1/certificates`                     | Admin; issue unique numbered certificate (`participant`, `winner`, `runner_up`, `outstanding`) |
| GET    | `/api/v1/certificates/:id/pdf`             | Admin or owning Player; download PDF certificate |
| GET    | `/api/v1/reports/:type`                    | Admin; export `tournaments`, `matches`, `players`, or `teams` as `json`, `pdf`, or `xlsx` |

Responses omit account, contact and enrollment data. `429 PUBLIC_RATE_LIMITED`
is returned after the public request threshold.

## Authentication

| Method | Endpoint                | Access                        | Purpose                                              |
| ------ | ----------------------- | ----------------------------- | ---------------------------------------------------- |
| POST   | `/api/v1/auth/register` | Public                        | Create a player account; submitted roles are ignored |
| POST   | `/api/v1/auth/login`    | Public, rate-limited          | Return an eight-hour bearer token                    |
| GET    | `/api/v1/auth/me`       | Bearer token, any active role | Return the signed-in user's public fields            |

Registration accepts `name`, `email`, and `password`. Login accepts `email`
and `password`. Login failures use the same `401 INVALID_CREDENTIALS` response
for an unknown email and an incorrect password. Duplicate registration returns
`409 EMAIL_TAKEN`. Responses never include `password_hash`.
Login permits five attempts per IP in a 15-minute window, then returns
`429 LOGIN_RATE_LIMITED`.

## Players

All player routes require a bearer token. Only an Admin or Coordinator can
list profiles. A player may read only their own profile. Phone and email are
returned only to the profile owner, Admins, and Coordinators.

| Method | Endpoint                     | Access                    | Purpose                                                                        |
| ------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------------------ |
| GET    | `/api/v1/players/me`         | Player                    | Read own profile; an incomplete profile returns `404 PLAYER_PROFILE_NOT_FOUND` |
| PUT    | `/api/v1/players/me`         | Player                    | Create or update own profile                                                   |
| GET    | `/api/v1/players`            | Admin, Coordinator        | Search and paginate profiles (`page`, `limit`, `search`)                       |
| GET    | `/api/v1/players/:id`        | Admin, Coordinator, owner | Read a profile                                                                 |
| PATCH  | `/api/v1/players/:id`        | Admin                     | Correct profile details                                                        |
| PATCH  | `/api/v1/players/:id/status` | Admin                     | Set account status to `active` or `inactive`                                   |

Profile data requires `enrollment_no` (unique, up to 30 characters),
`department` (up to 100 characters), `year` (integer 1–6), and `phone`
(10–15 digits with an optional leading `+`). Search matches name, enrollment
number, and department. Pagination defaults to 20 rows and caps at 100.
Inactive accounts receive the same login failure response as invalid
credentials.

## Sports

All sports routes require a bearer token. `GET /api/v1/sports` returns active
sports by default. Admins may pass `include_inactive=true` to include inactive
categories; other roles receive `403 FORBIDDEN` for that parameter. New sports
must use one of the four scoring types: `cricket`, `football`, `volleyball`,
or `kabaddi`.

| Method | Endpoint                    | Access             | Purpose                                                           |
| ------ | --------------------------- | ------------------ | ----------------------------------------------------------------- |
| GET    | `/api/v1/sports`            | Any logged-in user | List active sports, or all for Admin with `include_inactive=true` |
| POST   | `/api/v1/sports`            | Admin              | Create a sport category                                           |
| PATCH  | `/api/v1/sports/:id`        | Admin              | Update name, scoring type or description                          |
| PATCH  | `/api/v1/sports/:id/active` | Admin              | Activate or deactivate a category                                 |
| GET    | `/api/v1/players/me/sports` | Player             | Read own sport preferences                                        |
| PUT    | `/api/v1/players/me/sports` | Player             | Replace own preferences with active sport IDs                     |

Player preferences are replaced atomically. Unknown or inactive sport IDs are
rejected. Categories are deactivated instead of deleted.

## Fixtures

Fixture routes require a bearer token. Any logged-in user may list fixtures;
only Admins and Coordinators may generate or regenerate them. Generation uses
the tournament format unless `format` is supplied. A request may include an
optional `seed` and `regenerate` boolean. Existing fixtures return
`409 FIXTURES_EXIST`; started matches prevent regeneration with
`409 FIXTURES_IN_PROGRESS`. The list is ordered by stage, round and match
number and includes team and venue names.

| Method | Endpoint                                    | Access             | Purpose                                                  |
| ------ | ------------------------------------------- | ------------------ | -------------------------------------------------------- |
| GET    | `/api/v1/tournaments/:id/fixtures`          | Any logged-in user | List ordered matches with team names, venue and schedule |
| POST   | `/api/v1/tournaments/:id/fixtures/generate` | Admin, Coordinator | Generate fixtures; returns `201` and matches             |

## Teams

All team routes require a bearer token. Teams can be searched by name and
filtered by `sport_id`; list responses include `page`, `limit`, `total`, and
`items`. Team detail responses include members' name and department for all
roles. Only Admins and Coordinators also receive member enrollment numbers.

| Method | Endpoint                              | Access             | Purpose                                                             |
| ------ | ------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| GET    | `/api/v1/teams`                       | Any logged-in user | Search, filter and paginate teams                                   |
| GET    | `/api/v1/teams/:id`                   | Any logged-in user | Read a team and its role-filtered member list                       |
| POST   | `/api/v1/teams`                       | Admin              | Create a team                                                       |
| PATCH  | `/api/v1/teams/:id`                   | Admin              | Update a team's name or sport (sport is locked while members exist) |
| DELETE | `/api/v1/teams/:id`                   | Admin              | Delete a team and its memberships atomically                        |
| POST   | `/api/v1/teams/:id/members`           | Admin              | Add an active player profile to a team                              |
| DELETE | `/api/v1/teams/:id/members/:playerId` | Admin              | Remove a member and clear captain if needed                         |
| PATCH  | `/api/v1/teams/:id/captain`           | Admin              | Set a current member as captain                                     |
| GET    | `/api/v1/players/me/teams`            | Player             | List the signed-in player's teams                                   |

Team names are unique within each sport. A player can belong to only one team
per sport; duplicate assignments return `409 PLAYER_ALREADY_IN_TEAM`. The
database also enforces the team/sport match on each membership.

## Venues

All venue routes require a bearer token. List requests accept `page` (default
1), `limit` (default 20, maximum 100), `search` (venue name), and `type`
(`ground` or `court`).

| Method | Endpoint             | Access             | Purpose                    |
| ------ | -------------------- | ------------------ | -------------------------- |
| GET    | `/api/v1/venues`     | Any logged-in user | Search and paginate venues |
| GET    | `/api/v1/venues/:id` | Any logged-in user | Read venue details         |
| POST   | `/api/v1/venues`     | Admin, Coordinator | Create a venue             |
| PATCH  | `/api/v1/venues/:id` | Admin, Coordinator | Update venue details       |
| DELETE | `/api/v1/venues/:id` | Admin              | Delete a venue             |

Venue names are unique and limited to 100 characters. `location` is limited
to 200 characters and `notes` to 500. `active` controls whether a venue can be
selected for new match schedules. A venue in use by a tournament cannot be
deleted because the foreign key restricts deletion.

## Tournaments

All tournament routes require a bearer token. Admins and Coordinators can see
all statuses. Players and Viewers only see `published`, `ongoing`, and
`completed` tournaments. Lists accept `page`, `limit`, `sport_id`, `status`,
`format`, and `search`.

| Method | Endpoint                                        | Access             | Purpose                                                         |
| ------ | ----------------------------------------------- | ------------------ | --------------------------------------------------------------- |
| GET    | `/api/v1/tournaments/rule-defaults?sportId=:id` | Any logged-in user | Load editable rules for the sport's scoring type                |
| GET    | `/api/v1/tournaments`                           | Any logged-in user | Search, filter, and paginate visible tournaments                |
| GET    | `/api/v1/tournaments/:id`                       | Any logged-in user | Read tournament, teams, and venues subject to status visibility |
| POST   | `/api/v1/tournaments`                           | Admin, Coordinator | Create a draft; `created_by` is taken from the token            |
| PATCH  | `/api/v1/tournaments/:id`                       | Admin, Coordinator | Update; rules, format, and sport are draft-only                 |
| DELETE | `/api/v1/tournaments/:id`                       | Admin              | Delete a draft tournament                                       |
| POST   | `/api/v1/tournaments/:id/teams`                 | Admin, Coordinator | Add a same-sport team to a draft, optionally with a seed        |
| DELETE | `/api/v1/tournaments/:id/teams/:teamId`         | Admin, Coordinator | Remove a team from a draft                                      |
| PUT    | `/api/v1/tournaments/:id/venues`                | Admin, Coordinator | Replace venue assignments on a draft or published tournament    |
| POST   | `/api/v1/tournaments/:id/publish`               | Admin, Coordinator | Publish when teams, venues, dates, and required rules are ready |

Publishing failures use `409 TOURNAMENT_NOT_READY` with a `fields.missing`
array identifying each unmet requirement. Drafts are hidden from Players and
Viewers. The proposal defaults are stored in each tournament's editable JSON
rules object. Scheduling defaults are 60 minutes per match, 15 minutes of
venue turnover, and 60 minutes of team rest; cricket overs and kabaddi match
lengths remain sport-specific editable values.

## Match scheduling

Scheduling requests use local date and time values in `INSTITUTE_TIME_ZONE`
(default `Asia/Kolkata`). Stored `scheduled_at` values and API responses are
UTC. Preview is read-only. Apply recomputes inside one transaction and locks
the selected venues and involved teams.

| Method | Endpoint                                   | Access             | Purpose                                              |
| ------ | ------------------------------------------ | ------------------ | ---------------------------------------------------- |
| POST   | `/api/v1/tournaments/:id/schedule/preview` | Admin, Coordinator | Preview proposed slots and unscheduled reasons       |
| POST   | `/api/v1/tournaments/:id/schedule/apply`   | Admin, Coordinator | Recompute and save a schedule                        |
| PATCH  | `/api/v1/matches/:matchId/schedule`        | Admin, Coordinator | Move a scheduled match to an active tournament venue |
| DELETE | `/api/v1/tournaments/:id/schedule`         | Admin, Coordinator | Clear venue and time on scheduled matches            |

Preview and apply accept `{start_date,end_date,daily_start_time,daily_end_time,venue_ids,skip_dates?,match_duration_minutes?,break_minutes_between_matches?,team_rest_minutes?,overwrite?}`. `overwrite` defaults to false. Invalid or inactive tournament venues return `400 INVALID_VENUES`; write conflicts return `409 SCHEDULE_CONFLICT` with details. Every schedule write records an audit row.

## Complete endpoint contract index

All request and response bodies are JSON. Successful create operations return
the named resource envelope below with `201`; successful deletes return `204`
with no body. Validation errors are `400 VALIDATION_ERROR` with `fields`;
protected calls without a valid token are `401 UNAUTHORIZED`, and role failures
are `403 FORBIDDEN`. Resource errors use the module-specific codes shown here.

| Method and path                                     | Who can call                      | Request                                                 | Response                                                     | Other errors                                                                              |
| --------------------------------------------------- | --------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------ |
| GET `/health`                                       | Anyone                            | None                                                    | `{status:"ok"}`                                              | —                                                                                         |
| POST `/api/v1/auth/register`                        | Anyone                            | `{name,email,password}`; extra `role` ignored           | `{user:{id,name,email,role,status}}`                         | `409 EMAIL_TAKEN`                                                                         |
| POST `/api/v1/auth/login`                           | Anyone, limited to 5/IP/15m       | `{email,password}`                                      | `{token,expiresAt,user}`                                     | `401 INVALID_CREDENTIALS`; `429 LOGIN_RATE_LIMITED`                                       |
| GET `/api/v1/auth/me`                               | Any active role                   | Bearer token                                            | `{user:{id,name,email,role,status}}`                         | `401 UNAUTHORIZED`                                                                        |
| GET `/api/v1/players/me`                            | Player                            | Bearer token                                            | `{player}` with own profile fields                           | `404 PLAYER_PROFILE_NOT_FOUND`                                                            |
| PUT `/api/v1/players/me`                            | Player                            | `{enrollment_no,department,year,phone}`                 | `{player}`                                                   | `409` duplicate enrollment                                                                |
| GET `/api/v1/players/me/teams`                      | Player                            | Bearer token                                            | `{teams:[team...]}`                                          | —                                                                                         |
| GET `/api/v1/players/me/sports`                     | Player                            | Bearer token                                            | `{sports:[sport...]}`                                        | —                                                                                         |
| PUT `/api/v1/players/me/sports`                     | Player                            | `{sport_ids:[id...]}`                                   | `{sports:[sport...]}`                                        | `400` unknown or inactive sport                                                           |
| GET `/api/v1/players`                               | Admin, Coordinator                | `page,limit,search`                                     | `{items,page,limit,total}`                                   | —                                                                                         |
| GET `/api/v1/players/:id`                           | Admin, Coordinator, profile owner | None                                                    | `{player}`; contacts role-filtered                           | `404 PLAYER_PROFILE_NOT_FOUND`                                                            |
| PATCH `/api/v1/players/:id`                         | Admin                             | Profile fields                                          | `{player}`                                                   | `404 PLAYER_PROFILE_NOT_FOUND`; `409` duplicate enrollment                                |
| PATCH `/api/v1/players/:id/status`                  | Admin                             | `{status:"active"                                       | "inactive"}`                                                 | `{player}`                                                                                | `404 PLAYER_PROFILE_NOT_FOUND` |
| GET `/api/v1/sports`                                | Any active role                   | Optional `include_inactive=true` (Admin only)           | `{sports:[sport...]}`                                        | `403 FORBIDDEN` for non-Admin inactive query                                              |
| POST `/api/v1/sports`                               | Admin                             | `{name,scoring_type,description?}`                      | `{sport}`                                                    | `409 SPORT_NAME_TAKEN`                                                                    |
| PATCH `/api/v1/sports/:id`                          | Admin                             | Any of `name,scoring_type,description`                  | `{sport}`                                                    | `404 SPORT_NOT_FOUND`; `409 SPORT_NAME_TAKEN`                                             |
| PATCH `/api/v1/sports/:id/active`                   | Admin                             | `{active:boolean}`                                      | `{sport}`                                                    | `404 SPORT_NOT_FOUND`                                                                     |
| GET `/api/v1/teams`                                 | Any active role                   | `page,limit,search,sport_id`                            | `{items,page,limit,total}`                                   | —                                                                                         |
| GET `/api/v1/teams/:id`                             | Any active role                   | None                                                    | `{team}` with role-filtered members                          | `404 TEAM_NOT_FOUND`                                                                      |
| POST `/api/v1/teams`                                | Admin                             | `{name,sport_id}`                                       | `{team}`                                                     | `404 SPORT_NOT_FOUND`; `409 TEAM_NAME_TAKEN`                                              |
| PATCH `/api/v1/teams/:id`                           | Admin                             | `{name?,sport_id?}`                                     | `{team}`                                                     | `404 TEAM_NOT_FOUND`/`SPORT_NOT_FOUND`; `409 TEAM_NAME_TAKEN` or `TEAM_SPORT_LOCKED`      |
| DELETE `/api/v1/teams/:id`                          | Admin                             | None                                                    | No body                                                      | `404 TEAM_NOT_FOUND`                                                                      |
| POST `/api/v1/teams/:id/members`                    | Admin                             | `{player_id}`                                           | `{team}`                                                     | `404 TEAM_NOT_FOUND`/`PLAYER_NOT_FOUND`; `409 PLAYER_ALREADY_IN_TEAM`                     |
| DELETE `/api/v1/teams/:id/members/:playerId`        | Admin                             | None                                                    | No body (`204`)                                              | `404 TEAM_NOT_FOUND`/`TEAM_MEMBER_NOT_FOUND`                                              |
| PATCH `/api/v1/teams/:id/captain`                   | Admin                             | `{player_id}`                                           | `{team}`                                                     | `404 TEAM_NOT_FOUND`/`TEAM_MEMBER_NOT_FOUND`                                              |
| GET `/api/v1/venues`                                | Any active role                   | `page,limit,search,type`                                | `{items,page,limit,total}`                                   | —                                                                                         |
| GET `/api/v1/venues/:id`                            | Any active role                   | None                                                    | `{venue}`                                                    | `404 VENUE_NOT_FOUND`                                                                     |
| POST `/api/v1/venues`                               | Admin, Coordinator                | `{name,type,location?,notes?}`                          | `{venue}`                                                    | `409 VENUE_NAME_TAKEN`                                                                    |
| PATCH `/api/v1/venues/:id`                          | Admin, Coordinator                | Any of `name,type,location,notes`                       | `{venue}`                                                    | `404 VENUE_NOT_FOUND`; `409 VENUE_NAME_TAKEN`                                             |
| DELETE `/api/v1/venues/:id`                         | Admin                             | None                                                    | No body                                                      | `404 VENUE_NOT_FOUND`; `409 VENUE_IN_USE`                                                 |
| GET `/api/v1/tournaments/rule-defaults?sportId=:id` | Any active role                   | Sport ID query                                          | `{rules,scoring_type}`                                       | `404 SPORT_NOT_FOUND`                                                                     |
| GET `/api/v1/tournaments`                           | Any active role                   | `page,limit,search,sport_id,status,format`              | `{items,page,limit,total}`                                   | `400` invalid filter                                                                      |
| GET `/api/v1/tournaments/:id`                       | Any active role                   | None                                                    | `{tournament}` with teams, venues and rules                  | `404 TOURNAMENT_NOT_FOUND` or hidden draft                                                |
| POST `/api/v1/tournaments`                          | Admin, Coordinator                | `{name,sport_id,format,start_date,end_date,rules?}`     | `{tournament}` draft                                         | `404 SPORT_NOT_FOUND`; `400 TOURNAMENT_RULES_INVALID_FOR_SPORT`                           |
| PATCH `/api/v1/tournaments/:id`                     | Admin, Coordinator                | Any of `name,sport_id,format,start_date,end_date,rules` | `{tournament}`                                               | `404 TOURNAMENT_NOT_FOUND`; `400 INVALID_TOURNAMENT_DATES`; `409 TOURNAMENT_RULES_LOCKED` |
| DELETE `/api/v1/tournaments/:id`                    | Admin                             | None                                                    | No body                                                      | `404 TOURNAMENT_NOT_FOUND`; `409 TOURNAMENT_NOT_DRAFT`                                    |
| POST `/api/v1/tournaments/:id/teams`                | Admin, Coordinator                | `{team_id,seed?}`                                       | `{tournament}`                                               | `404` missing tournament/team; `409 TEAM_SPORT_MISMATCH` or `TEAM_ALREADY_IN_TOURNAMENT`  |
| DELETE `/api/v1/tournaments/:id/teams/:teamId`      | Admin, Coordinator                | None                                                    | `{tournament}`                                               | `404` missing tournament/team; `409 TOURNAMENT_NOT_DRAFT`                                 |
| PUT `/api/v1/tournaments/:id/venues`                | Admin, Coordinator                | `{venue_ids:[id...]}`                                   | `{tournament}`                                               | `404 TOURNAMENT_NOT_FOUND`; `409` when assignment is locked                               |
| POST `/api/v1/tournaments/:id/publish`              | Admin, Coordinator                | Empty JSON object                                       | `{tournament}` published                                     | `404 TOURNAMENT_NOT_FOUND`; `409 TOURNAMENT_NOT_READY` with missing items                 |
| GET `/api/v1/public/tournaments`                    | Anyone, limited to 60/IP/15m      | `page,limit,sport,sport_id,status,search`               | `{items,page,limit,total}`; `limit` capped at 50             | `400 VALIDATION_ERROR`; `429 PUBLIC_RATE_LIMITED`                                         |
| GET `/api/v1/public/tournaments/:id`                | Anyone, same public limit         | None                                                    | `{tournament}` with public rules, team names and venue names | `404 PUBLIC_RESOURCE_NOT_FOUND`; `429 PUBLIC_RATE_LIMITED`                                |
| GET `/api/v1/public/teams/:id`                      | Anyone, same public limit         | None                                                    | `{team}` with sport and member names only                    | `404 PUBLIC_RESOURCE_NOT_FOUND`; `429 PUBLIC_RATE_LIMITED`                                |
| GET `/api/v1/public/venues`                         | Anyone, same public limit         | None                                                    | `{items:[{id,name,type,location}]}`                          | `429 PUBLIC_RATE_LIMITED`                                                                 |
## Match management

All match routes validate path and body parameters with Zod. Every write route requires `admin` or `coordinator` role (default deny); `GET` requires any authenticated active role and hides draft tournament matches from players and viewers (`404 MATCH_NOT_FOUND`).

| Method | Endpoint | Access | Request | Response / Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/v1/matches/:matchId` | Any active role | None | `{ match }` with team names, venue, status, summary score, `score_detail`, `version`, timestamps, `status_reason`, `sport_type` |
| POST | `/api/v1/matches/:matchId/start` | Admin, Coordinator | `{}` | Transitions `scheduled → live`, sets `started_at`, increments `version`, writes `audit_log`. Rejects bye (`422 MATCH_IS_BYE`), unknown teams (`422 MATCH_TEAMS_UNKNOWN`), invalid state (`409 INVALID_TRANSITION`). |
| PATCH | `/api/v1/matches/:matchId/score` | Admin, Coordinator | `{ score_detail, expected_version }` | Live matches only (`409 INVALID_TRANSITION`). Validates via sport scoring module (`400 INVALID_SCORE`). Conditional update with optimistic concurrency; stale version returns `409 VERSION_CONFLICT` with `fields.current_match`. Writes `audit_log`. |
| POST | `/api/v1/matches/:matchId/abandon` | Admin, Coordinator | `{ reason }` (3–500 chars) | Transitions `live → abandoned`, sets `ended_at` and `status_reason`, increments `version`, writes `audit_log`. |
| POST | `/api/v1/matches/:matchId/cancel` | Admin, Coordinator | `{ reason }` (3–500 chars) | Transitions `scheduled → cancelled`, sets `status_reason`, increments `version`, writes `audit_log`. |
| POST | `/api/v1/matches/:matchId/complete` | Admin, Coordinator | `{ decided_by, score_detail?, winner_team_id? }` | Completes a `live` match (`regular`, `penalties`, `super_over`, `golden_raid`), sets `ended_at`, `winner_team_id`, `result_type`, advances winner to `next_match_id`, writes `audit_log`. |
| POST | `/api/v1/matches/:matchId/walkover` | Admin, Coordinator | `{ winner_team_id, reason }` | Awards walkover from `scheduled` or `live`, sets `ended_at`, advances winner to `next_match_id`, writes `audit_log`. |
| PATCH | `/api/v1/matches/:matchId/correct` | Admin, Coordinator | `{ score_detail, decided_by, winner_team_id?, reason }` | Corrects a `completed` match, updates downstream slot if `next_match` is still `scheduled` (`409 BRACKET_LOCKED` otherwise), writes `audit_log`. |
