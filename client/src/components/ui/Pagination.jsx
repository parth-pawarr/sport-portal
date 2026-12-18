import { Button } from './Button.jsx';

export function Pagination({ page, pages, onPageChange, disabled = false }) {
  return (
    <nav
      aria-label="Pagination"
      className="mt-5 flex flex-wrap items-center gap-3"
    >
      <Button
        variant="secondary"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <span aria-live="polite">
        Page {page} of {pages}
      </span>
      <Button
        variant="secondary"
        disabled={disabled || page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
