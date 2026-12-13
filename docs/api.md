# API baseline

The REST API will use the `/api/v1` prefix and the error shape defined in
`spec.md`. The Phase 0 server shell exposes `GET /health`, returning
`{ "status": "ok" }`; feature endpoints are added in later phases.

## Authentication

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Create a player account; submitted roles are ignored |
| POST | `/api/v1/auth/login` | Public, rate-limited | Return an eight-hour bearer token |
| GET | `/api/v1/auth/me` | Bearer token, any active role | Return the signed-in user's public fields |

Registration accepts `name`, `email`, and `password`. Login accepts `email`
and `password`. Login failures use the same `401 INVALID_CREDENTIALS` response
for an unknown email and an incorrect password. Duplicate registration returns
`409 EMAIL_TAKEN`. Responses never include `password_hash`.
Login permits five attempts per IP in a 15-minute window, then returns
`429 LOGIN_RATE_LIMITED`.
