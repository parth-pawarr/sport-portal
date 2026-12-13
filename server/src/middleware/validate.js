const { AppError } = require('./AppError');

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
      );
      return next(new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', fields));
    }

    req.validated = parsed.data;
    return next();
  };
}

module.exports = { validate };
