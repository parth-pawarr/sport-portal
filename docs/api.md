# API

The REST API uses the `/api/v1` prefix and error shape defined in `spec.md`.
`GET /health` returns `{ "status": "ok" }`.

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

## Teams

All team routes require a bearer token. Teams can be searched by name and
filtered by `sport_id`; list responses include `page`, `limit`, `total`, and
`items`. Team detail responses include members' name and department for all
roles. Only Admins and Coordinators also receive member enrollment numbers.

| Method | Endpoint | Access | Purpose |
| ------ | -------- | ------ | ------- |
| GET | `/api/v1/teams` | Any logged-in user | Search, filter and paginate teams |
| GET | `/api/v1/teams/:id` | Any logged-in user | Read a team and its role-filtered member list |
| POST | `/api/v1/teams` | Admin | Create a team |
| PATCH | `/api/v1/teams/:id` | Admin | Update a team's name or sport (sport is locked while members exist) |
| DELETE | `/api/v1/teams/:id` | Admin | Delete a team and its memberships atomically |
| POST | `/api/v1/teams/:id/members` | Admin | Add an active player profile to a team |
| DELETE | `/api/v1/teams/:id/members/:playerId` | Admin | Remove a member and clear captain if needed |
| PATCH | `/api/v1/teams/:id/captain` | Admin | Set a current member as captain |
| GET | `/api/v1/players/me/teams` | Player | List the signed-in player's teams |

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
to 200 characters and `notes` to 500. When tournament venue links are added,
their foreign key must restrict deletion of venues in use.
