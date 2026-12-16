export function Card({ children, className = '' }) {
  return (
    <section
      className={`rounded-xl border border-line bg-card p-5 shadow-sm sm:p-7 ${className}`}
    >
      {children}
    </section>
  );
}
