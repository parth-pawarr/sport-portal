function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const status = error.status ?? (error.name === 'ZodError' ? 400 : 500);
  const code = error.code ?? (status === 400 ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR');
  const fields = error.fields ?? (error.name === 'ZodError'
    ? Object.fromEntries(error.issues.map((issue) => [issue.path.join('.'), issue.message]))
    : {});

  return res.status(status).json({
    error: {
      code,
      message: status === 500 ? 'An unexpected error occurred' : error.message,
      fields,
    },
  });
}

module.exports = { errorHandler };
