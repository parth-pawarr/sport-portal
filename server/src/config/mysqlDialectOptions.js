const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1']);

function mysqlDialectOptions(env = process.env) {
  if (env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'true') return {};

  const host = env.DB_HOST ?? '127.0.0.1';
  if (!loopbackHosts.has(host)) {
    throw new Error('Public key retrieval is allowed only for loopback MySQL hosts');
  }

  return { allowPublicKeyRetrieval: true };
}

module.exports = { mysqlDialectOptions };
