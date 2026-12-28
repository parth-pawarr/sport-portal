# Development demo seed

The demo seed creates deterministic test players and profiles, the four
canonical sports when missing, department teams, five marked venues, and the
fixture-testing tournaments. It does not create matches or fixtures. The
groups-9 tournament keeps the app's default `group_size` of 5, so the current
generator splits 9 teams into groups of 5 and 4.

From `server/`, run:

```sh
npm run db:seed:demo -- --yes
npm run db:seed:demo -- --yes --seed=20270101 --departments=8 --players-per-dept=40 --extra-teams=5
npm run db:seed:demo:reset -- --yes
```

The default seed is `20261228`, with 8 departments and 40 players per
department. The script prints the target database and does nothing without
`--yes`. It always refuses `NODE_ENV=production`; it also refuses a database
host other than `127.0.0.1`, `localhost`, or the Docker Compose service `mysql`
unless `--i-know-this-is-not-local` is supplied.

The demo accounts are `seed.admin@seed.example` (Admin),
`seed.coordinator@seed.example` (Coordinator), and `seed.player@seed.example`
(Player). The default shared password is `SeedDemo2027!`. Set
`SEED_DEMO_PASSWORD` to use another password; when set, the script does not
print its value. The real admin seeder account is not changed.

Reset removes rows marked by the seeded email domain, script-created venue
notes, owned `SEED ` teams, and demo-admin-created `SEED ` tournaments. It also
removes matches and tournament audit rows for those tournaments. Reset checks
for seeded players, teams, venues, or audit records connected to non-demo data
and stops before deleting if it finds such a reference. Canonical sports are
shared with the application and are never deleted.

Department names come from the requested list because the schema has no
department table or enum. The current sports schema has no team-size fields;
the seed uses 11 for football and cricket, 6 for volleyball, and 7 for kabaddi.
Players have active accounts and complete profiles; the schema has no separate
profile approval status. Published and draft are the existing tournament
statuses used by the app.
