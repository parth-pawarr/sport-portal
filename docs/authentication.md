# Authentication token storage

The client stores the bearer token in `localStorage` and sends it in the
`Authorization: Bearer` header. The server token expires after eight hours,
and the client also clears the stored token when its expiry time is reached.

This follows the T-101 storage requirement. The trade-off is that a script
injected into the page could read a token from `localStorage`; avoid unsafe HTML
insertion and keep browser security protections in place. Production API calls
must use HTTPS.
