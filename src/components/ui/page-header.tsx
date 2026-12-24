import { cn } from "@/lib/utils";
import { ZelligeStar } from "@/components/ui/section-header";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}

/** Workspace page header: title first, context line below, one primary action. */
export function PageHeader({
  title,
  description,
  action,
  eyebrow,
  className
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-7 border-b border-line pb-5 sm:mb-8 sm:pb-6",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[1.875rem] font-semibold leading-[1.08] tracking-[-0.015em] text-fg md:text-[2.375rem]">
            {title}
          </h1>
          {eyebrow || description ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-relaxed text-muted">
              {eyebrow ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zellige dark:text-zellige-light">
                  <ZelligeStar className="h-3 w-3" />
                  {eyebrow}
                </span>
              ) : null}
              {eyebrow && description ? (
                <span className="hidden h-3 w-px bg-line sm:inline-block" aria-hidden="true" />
              ) : null}
              {description ? <p className="max-w-prose">{description}</p> : null}
            </div>
          ) : null}
        </div>
        {action ? (
          <div className="flex shrink-0 flex-wrap gap-2 max-sm:[&>*]:w-full">{action}</div>
        ) : null}
      </div>
    </div>
  );
}
