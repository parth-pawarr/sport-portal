import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';

export function PublicStates({
  state,
  error,
  retry,
  empty,
  isEmpty = false,
  loading = 'Loading…',
  children,
}) {
  if (state === 'loading')
    return (
      <p role="status" className="mt-5 rounded-xl bg-card p-6 text-muted">
        {loading}
      </p>
    );
  if (state === 'error') return <ErrorState message={error} onRetry={retry} />;
  if (state === 'ready' && isEmpty) return <EmptyState>{empty}</EmptyState>;
  return children;
}
