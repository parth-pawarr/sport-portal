export function Button({
  children,
  className = '',
  variant = 'primary',
  ...props
}) {
  const base =
    'inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-not-allowed disabled:opacity-50';
  const styles = {
    primary: 'bg-lime text-navy hover:bg-lime-hover',
    dark: 'bg-navy text-white hover:bg-navy-2',
    outline:
      'border border-input bg-transparent text-current hover:bg-navy-2 hover:text-white',
    secondary: 'border border-input bg-card text-ink hover:bg-surface',
  };

  return (
    <button
      className={`${base} ${styles[variant] ?? styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
