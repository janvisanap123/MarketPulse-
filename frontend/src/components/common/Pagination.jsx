import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({
  page = 1,
  limit = 10,
  total = 0,
  totalPages = 1,
  onPageChange,
  onLimitChange,
  entityLabel = 'results',
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const getVisiblePages = () => {
    const pages = [];
    const maxButtons = 5;
    let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    if (endPage - startPage + 1 < maxButtons) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }
    for (let i = startPage; i <= endPage; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="mp-pagination">
      <div className="mp-pagination__info tabular-nums">
        <span>
          Showing {start}–{end} of {total} {entityLabel}
        </span>

        {onLimitChange && (
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span>Rows:</span>
            <select
              className="mp-select"
              style={{ width: '76px', height: '32px', padding: '0 8px' }}
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Rows per page"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </label>
        )}
      </div>

      <div className="mp-pagination__controls">
        <button
          type="button"
          className="mp-page-btn"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={15} aria-hidden="true" />
        </button>

        {getVisiblePages().map((num) => (
          <button
            key={num}
            type="button"
            className={`mp-page-btn tabular-nums ${num === page ? 'mp-page-btn--active' : ''}`.trim()}
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          className="mp-page-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
