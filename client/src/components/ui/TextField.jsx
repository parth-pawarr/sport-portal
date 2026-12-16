import { forwardRef } from 'react';

export const TextField = forwardRef(function TextField(
  { label, error, id, className = '', ...props },
  ref,
) {
  const fieldId = id ?? props.name;
  const errorId = `${fieldId}-error`;

  return (
    <div className="grid gap-1.5">
      <label className="text-sm font-semibold text-muted" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        ref={ref}
        className={`min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-ink shadow-sm outline-none focus:border-navy focus:ring-[3px] focus:ring-lime ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-700" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
});
