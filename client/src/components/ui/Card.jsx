export function Card({ children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-8 shadow-sm ${className}`}>
      {children}
    </section>
  );
}
