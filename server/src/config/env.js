function getConfig(env = process.env) {
  const jwtSecret = env.JWT_SECRET;
  if (typeof jwtSecret !== 'string' || jwtSecret.trim().length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters');
  }

  const clientOrigin = env.CLIENT_ORIGIN;
  let parsedOrigin;
  try {
    parsedOrigin = new URL(clientOrigin);
  } catch {
    throw new Error('CLIENT_ORIGIN must be a valid http or https origin');
  }

  if (
    clientOrigin === '*' ||
    !['http:', 'https:'].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== clientOrigin
  ) {
    throw new Error('CLIENT_ORIGIN must be one exact http or https origin');
  }

  return { jwtSecret, clientOrigin };
}

module.exports = { getConfig };
