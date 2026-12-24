import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  caption: string;
  emptyMessage?: string;
}

/**
 * Semantic table on desktop (>= 768px). Below that breakpoint each row is
 * rendered as a stacked card with visible field labels, so no column is lost
 * and no horizontal scrolling is needed.
 */
export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  caption,
  emptyMessage = "Aucune donnée à afficher."
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-line bg-surface px-4 py-10 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface">
      <table className="block w-full text-sm md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="border-b border-fg/15 bg-transparent">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-4 py-3 text-start text-xs font-semibold text-muted",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className="mb-3 block rounded-md border border-line bg-surface p-4 last:mb-0 md:mb-0 md:table-row md:rounded-none md:border-0 md:border-b md:border-line md:p-0 md:last:border-b-0 md:hover:bg-subtle/60"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  data-label={col.header || undefined}
                  className={cn(
                    "block px-0 py-1.5 align-middle text-fg before:block before:content-[attr(data-label)] before:text-xs before:font-semibold before:text-muted md:table-cell md:px-4 md:py-3 md:before:hidden",
                    !col.header && "before:hidden",
                    col.hideOnMobile && "hidden md:table-cell",
                    col.className
                  )}
                >
                  {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
