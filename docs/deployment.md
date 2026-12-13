# Deployment decision

Development versions: Node.js 26 and MySQL 9.7.

`DB_ALLOW_PUBLIC_KEY_RETRIEVAL` is off by default. When enabled, the server
allows public key retrieval only for loopback hosts (`localhost`, `127.0.0.1`,
or `::1`), for local Docker MySQL authentication. Production database
connections must use TLS; keep this setting disabled.

The API and MySQL host has not been selected. Outbound email behavior has not
been confirmed. These decisions require coordinator input before deployment.
