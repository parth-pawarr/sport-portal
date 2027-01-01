const transitions = {
  scheduled: { start: 'live', cancel: 'cancelled', walkover: 'walkover' },
  live: { abandon: 'abandoned', complete: 'completed', walkover: 'walkover' },
};

function transition(status, action) {
  const next = transitions[status]?.[action];
  if (!next) return null;
  return next;
}

module.exports = { transition, transitions };
