import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  accessor: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string | number;
  emptyMessage?: string;
  loading?: boolean;
  loadingRows?: number;
  onRowClick?: (row: T) => void;
  className?: string;
};

export function DataTable<T>({
  columns,
  data,
  getRowId,
  emptyMessage = "No records found.",
  loading = false,
  loadingRows = 5,
  onRowClick,
  className = "",
}: DataTableProps<T>) {
  const alignment = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-border ${className}`.trim()}>
      <table className="w-full min-w-max border-collapse text-sm">
        <thead className="bg-surface-hover">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`px-4 py-3 font-semibold text-muted-text ${alignment[column.align ?? "left"]} ${column.className ?? ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {loading ? (
            Array.from({ length: Math.max(1, loadingRows) }).map((_, index) => (
              <tr key={`loading-${index}`}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-border/60" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-4 py-12 text-center text-muted-text"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors hover:bg-surface-hover ${onRowClick ? "cursor-pointer" : ""}`}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-4 text-foreground ${alignment[column.align ?? "left"]} ${column.className ?? ""}`}
                  >
                    {column.accessor(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
