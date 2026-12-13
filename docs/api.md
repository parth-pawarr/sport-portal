# API baseline

The REST API will use the `/api/v1` prefix and the error shape defined in
`spec.md`. The Phase 0 server shell exposes `GET /health`, returning
`{ "status": "ok" }`; feature endpoints are added in later phases.
