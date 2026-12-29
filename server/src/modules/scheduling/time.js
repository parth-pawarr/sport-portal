function dateParts(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError('Invalid local date');
  const parts = match.slice(1).map(Number);
  const parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (parsed.toISOString().slice(0, 10) !== value)
    throw new RangeError('Invalid local date');
  return parts;
}

function timeParts(value) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) throw new RangeError('Invalid local time');
  const parts = match.slice(1).map((part) => Number(part ?? 0));
  if (parts[0] > 23 || parts[1] > 59 || parts[2] > 59)
    throw new RangeError('Invalid local time');
  return parts;
}

function zonedParts(date, timeZone) {
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  return Object.fromEntries(
    format.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
  );
}

function localDateTimeToUtc(localDateTime, timeZone = 'Asia/Kolkata') {
  if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(localDateTime)) {
    const instant = new Date(localDateTime);
    if (Number.isNaN(instant.valueOf())) throw new RangeError('Invalid time');
    return instant;
  }
  const [date, time] = localDateTime.split('T');
  const [year, month, day] = dateParts(date);
  const [hour, minute, second] = timeParts(time);
  const target = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = target;
  for (let attempt = 0; attempt < 5; attempt++) {
    const parts = zonedParts(new Date(guess), timeZone);
    const represented = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    const delta = target - represented;
    if (!delta) return new Date(guess);
    guess += delta;
  }
  throw new RangeError('Local time does not exist in the institute time zone');
}

function addMinutes(date, minutes) {
  return new Date(date.valueOf() + minutes * 60_000);
}

function ceilMinute(date) {
  return new Date(Math.ceil(date.valueOf() / 60_000) * 60_000);
}

module.exports = {
  addMinutes,
  ceilMinute,
  dateParts,
  localDateTimeToUtc,
  timeParts,
};
