import { forwardRef } from 'react';

export const TextField = forwardRef(function TextField({ label, error, id, className = '', ...props }, ref) {
  const fieldId = id ?? props.name;
  const errorId = `${fieldId}-error`;

  return (
    <div className="grid gap-1.5">
      <label className="text-sm font-medium text-slate-700" htmlFor={fieldId}>
        {label}
      </label>
      <input
        id={fieldId}
        ref={ref}
        className={`rounded-lg border border-slate-300 px-3 py-2 text-ink shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-50 ${className}`}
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
