export function Label({ htmlFor, children, className = '' }) {
  return (
    <label
      className={`text-sm font-semibold text-muted ${className}`}
      htmlFor={htmlFor}
    >
      {children}
    </label>
  );
}
