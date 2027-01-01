const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const list = wrap(async (req, res) =>
  res.json({
    announcements: await service.listAnnouncements(req.validated.query),
  }),
);

const create = wrap(async (req, res) =>
  res
    .status(201)
    .json(await service.createAnnouncement(req.validated.body, req.user.id)),
);

const myNotifications = wrap(async (req, res) =>
  res.json({
    notifications: await service.listMyNotifications(req.user.id),
  }),
);

const markRead = wrap(async (req, res) =>
  res.json({
    notification: await service.markNotificationRead(
      req.validated.params.id,
      req.user.id,
    ),
  }),
);

const emailLog = wrap(async (req, res) =>
  res.json({
    emails: await service.listEmailLog(req.validated.query),
  }),
);

module.exports = { create, emailLog, list, markRead, myNotifications };
