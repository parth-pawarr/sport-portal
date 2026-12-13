export function Button({ children, className = '', variant = 'primary', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';
  const styles = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600',
    secondary: 'border border-slate-300 bg-white text-ink hover:bg-slate-50 focus-visible:outline-slate-500',
  };

  return (
    <button className={`${base} ${styles[variant] ?? styles.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
