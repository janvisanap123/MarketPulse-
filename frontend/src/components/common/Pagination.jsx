import Button from './Button';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;

  const { page, pages, total } = pagination;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-cream pt-4 text-xs text-muted">
      <span className="font-data">
        Showing page <strong className="text-brown-espresso">{page}</strong> of{' '}
        <strong className="text-brown-espresso">{pages}</strong> ({total} records)
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
