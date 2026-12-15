import { Button } from '../../components/ui/Button.jsx';

export function PublicStates({ state, error, retry, empty, isEmpty = false, loading = 'Loading…', children }) {
  if (state === 'loading') return <p role="status" className="mt-5">{loading}</p>;
  if (state === 'error') return <div className="mt-5"><p role="alert" className="text-red-700">{error}</p><Button className="mt-3" onClick={retry}>Retry</Button></div>;
  if (state === 'ready' && isEmpty) return <p className="mt-5">{empty}</p>;
  return children;
}
