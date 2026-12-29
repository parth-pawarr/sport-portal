const timeZone = import.meta.env.VITE_INSTITUTE_TIME_ZONE || 'Asia/Kolkata';

export function formatScheduledAt(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return '';
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function toLocalDateTimeInput(value) {
  if (!value) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(value));
  const result = Object.fromEntries(
    parts.map(({ type, value: part }) => [type, part]),
  );
  return `${result.year}-${result.month}-${result.day}T${result.hour}:${result.minute}`;
}
