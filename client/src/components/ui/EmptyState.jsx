export function EmptyState({ title = 'Nothing to show yet', children }) {
  return (
    <div className="rounded-xl border border-dashed border-input bg-card px-5 py-8 text-center">
      <h2 className="text-2xl text-ink">{title}</h2>
      <p className="mt-2 text-muted">{children}</p>
    </div>
  );
}
