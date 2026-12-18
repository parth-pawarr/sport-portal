export function Select({ label, id, className = '', children, ...props }) {
  const fieldId = id ?? props.name;
  return (
    <div className="grid gap-1.5">
      {label && (
        <label className="text-sm font-semibold text-muted" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <select
        id={fieldId}
        className={`min-h-11 rounded-lg border border-input bg-card px-3 text-ink focus:ring-[3px] focus:ring-lime ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
