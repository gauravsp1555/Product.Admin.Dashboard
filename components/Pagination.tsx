"use client";

interface PaginationProps {
  currentPage: number;
  limit: number;
  totalItems: number;
  itemsOnPage: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function buildPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: PageItem[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    items.push("ellipsis-left");
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    items.push(p);
  }

  if (windowEnd < totalPages - 1) {
    items.push("ellipsis-right");
  }

  items.push(totalPages);
  return items;
}

export default function Pagination({
  currentPage,
  limit,
  totalItems,
  itemsOnPage,
  isLoading,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const startItem = totalItems === 0 || itemsOnPage === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = startItem === 0 ? 0 : Math.min(startItem + itemsOnPage - 1, totalItems);
  const pageItems = buildPageItems(currentPage, totalPages);

  return (
    <div className="mt-6 flex flex-col lg:flex-row items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg shadow-sm gap-4">
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4 w-full lg:w-auto">
        <div className="flex items-center gap-2">
          <label htmlFor="page-size" className="text-sm text-gray-700">
            Per page:
          </label>
          <select
            id="page-size"
            value={limit}
            onChange={(e) => onLimitChange(parseInt(e.target.value, 10))}
            className="border border-gray-300 rounded-md text-sm py-1.5 px-3 text-gray-900 bg-white"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <p className="text-sm text-gray-600">
          {totalItems === 0
            ? "Showing 0 of 0"
            : `Showing ${startItem}–${endItem} of ${totalItems}`}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 w-full lg:w-auto">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1 || isLoading}
          className="px-3 py-1.5 text-sm text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {pageItems.map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-2 py-1 text-sm text-gray-400 select-none">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={isLoading || item === currentPage}
              aria-current={item === currentPage ? "page" : undefined}
              className={`min-w-8 px-2.5 py-1.5 text-sm rounded-md border transition-colors ${
                item === currentPage
                  ? "bg-indigo-600 text-white border-indigo-600 font-medium"
                  : "text-gray-700 border-gray-300 hover:bg-gray-50 disabled:opacity-50"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || isLoading || totalItems === 0}
          className="px-3 py-1.5 text-sm text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
