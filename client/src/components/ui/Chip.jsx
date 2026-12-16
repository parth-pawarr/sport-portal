export function Chip({ children, selected = false, onClick, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 text-sm font-semibold capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime ${selected ? 'border-lime bg-lime text-navy' : 'border-line bg-card text-ink hover:border-navy'}`}
      {...props}
    >
      {children}
    </button>
  );
}
