const transitions = {
  scheduled: { start: 'live', cancel: 'cancelled' },
  live: { abandon: 'abandoned' },
};
function transition(status, action) {
  const next = transitions[status]?.[action];
  if (!next) return null;
  return next;
}
module.exports = { transition, transitions };
