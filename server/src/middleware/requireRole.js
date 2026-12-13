const { AppError } = require('./AppError');

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required'));
    if (!allowedRoles.length || !allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
    }
    return next();
  };
}

module.exports = { requireRole };
