const service = require('./service');

function register(req, res, next) {
  service.register(req.validated.body)
    .then((result) => res.status(201).json(result))
    .catch(next);
}

function login(req, res, next) {
  service.login(req.validated.body)
    .then((result) => res.json(result))
    .catch(next);
}

function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = { login, me, register };
