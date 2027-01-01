const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const getReport = wrap(async (req, res) => {
  const { type } = req.validated.params;
  const { format, tournament_id } = req.validated.query;
  const result = await service.generateReport(type, format, tournament_id);
  if (format === 'json') return res.json(result);
  res.setHeader('Content-Type', result.contentType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${type}-report.${result.extension}"`,
  );
  return res.send(result.buffer);
});

module.exports = { getReport };
