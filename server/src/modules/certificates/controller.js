const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const issue = wrap(async (req, res) =>
  res.status(201).json({
    certificate: await service.issue(req.validated.body, req.user.id),
  }),
);

const list = wrap(async (req, res) =>
  res.json({
    certificates: await service.list(req.validated.query, req.user),
  }),
);

const download = wrap(async (req, res) => {
  const { cert, buffer } = await service.getPdf(
    req.validated.params.id,
    req.user,
  );
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${cert.certificate_no}.pdf"`,
  );
  return res.send(buffer);
});

module.exports = { download, issue, list };
