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
 * Semantic table on desktop (>= 1024px). Below that breakpoint (phone and
 * tablet) each row is rendered as a stacked card with visible field labels,
 * so no column is lost and no horizontal scrolling is needed. The desktop
 * table is wrapped in its own scroll container as a last-resort guard.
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
    <div className="overflow-x-auto rounded-md border border-line bg-surface">
      <table className="block w-full text-sm lg:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden lg:table-header-group">
          <tr className="border-b border-fg/15 bg-transparent">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-3 py-3 text-start text-xs font-semibold text-muted xl:px-4",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block lg:table-row-group">
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className="mb-3 block rounded-md border border-line bg-surface p-4 last:mb-0 lg:mb-0 lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:p-0 lg:last:border-b-0 lg:hover:bg-subtle/60"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  data-label={col.header || undefined}
                  className={cn(
                    "block px-0 py-1.5 align-middle text-fg before:block before:content-[attr(data-label)] before:text-xs before:font-semibold before:text-muted lg:table-cell lg:px-3 lg:py-3 lg:before:hidden xl:px-4",
                    !col.header && "before:hidden",
                    col.hideOnMobile && "hidden lg:table-cell",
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
