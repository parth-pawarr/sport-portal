const styles = {
  draft: 'bg-surface text-muted',
  published: 'bg-lime text-navy',
  ongoing: 'bg-orange-soft text-navy',
  completed: 'bg-navy-3 text-white',
  approved: 'bg-lime text-navy',
  pending: 'bg-orange-soft text-navy',
};
export function StatusPill({ status }) {
  const label = String(status ?? 'unknown').replaceAll('_', ' ');
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-semibold capitalize ${styles[status] ?? 'bg-surface text-ink'}`}
    >
      {label}
    </span>
  );
}
