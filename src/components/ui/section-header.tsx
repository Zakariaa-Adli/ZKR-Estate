import { cn } from "@/lib/utils";

/** Eight-point zellige star used sparingly as a folio marker. */
export function ZelligeStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("h-4 w-4 shrink-0 text-zellige", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8 0.5 9.9 4.2 13.9 3.3 13 7.3 15.5 8 13 8.7 13.9 12.7 9.9 11.8 8 15.5 6.1 11.8 2.1 12.7 3 8.7 0.5 8 3 7.3 2.1 3.3 6.1 4.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  id?: string;
}

export function SectionHeader({
  title,
  description,
  action,
  className,
  id
}: SectionHeaderProps) {
  return (
    <div className={cn("mb-6 md:mb-8", className)}>
      <div className="border-t border-line pt-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <ZelligeStar />
              <span className="h-px w-6 bg-line" aria-hidden="true" />
            </div>
            <h2
              id={id}
              className="font-display text-[1.75rem] font-medium leading-tight tracking-[-0.01em] text-fg md:text-[2.125rem]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted md:text-[15px]">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
