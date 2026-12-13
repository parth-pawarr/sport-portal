# Phase 0 test report

Phase 0 checks were run on Node 24.14.0. The server and client each have one
passing Vitest test. The `npm audit` check found zero client vulnerabilities;
the server has seven moderate transitive dependency advisories. Node 26 and
MySQL 9.7 runtime checks could not be performed in this environment.
