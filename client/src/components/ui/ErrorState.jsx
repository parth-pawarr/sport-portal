import { Button } from './Button.jsx';
export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-orange bg-card p-5" role="alert">
      <p className="font-semibold text-ink">
        {message || 'Something went wrong.'}
      </p>
      {onRetry && (
        <Button className="mt-4" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
