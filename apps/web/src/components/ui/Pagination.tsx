type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  className?: string;
};

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblingCount = 1,
  className = "",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const currentPage = Math.min(Math.max(1, page), totalPages);
  const siblings = Math.max(0, siblingCount);

  const pages = new Set<number>([1, totalPages]);

  for (
    let number = Math.max(2, currentPage - siblings);
    number <= Math.min(totalPages - 1, currentPage + siblings);
    number++
  ) {
    pages.add(number);
  }

  const sortedPages = [...pages].sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];

  sortedPages.forEach((number, index) => {
    if (index > 0 && number - sortedPages[index - 1] > 1) {
      items.push("ellipsis");
    }

    items.push(number);
  });

  function changePage(nextPage: number) {
    if (nextPage >= 1 && nextPage <= totalPages && nextPage !== currentPage) {
      onPageChange(nextPage);
    }
  }

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border border-border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => changePage(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${buttonClass} text-muted-text hover:bg-surface-hover`}
      >
        Previous
      </button>

      <div className="flex items-center gap-1">
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1 text-muted-text"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={`Go to page ${item}`}
              aria-current={currentPage === item ? "page" : undefined}
              onClick={() => changePage(item)}
              className={`${buttonClass} ${
                currentPage === item
                  ? "border-brand bg-brand text-white"
                  : "text-foreground hover:bg-surface-hover"
              }`}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => changePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${buttonClass} text-muted-text hover:bg-surface-hover`}
      >
        Next
      </button>
    </nav>
  );
}
