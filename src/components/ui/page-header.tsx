import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}

/** Workspace page header: one H1, short description, one primary action. */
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
        "mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-[13px] font-semibold text-zellige-dark">{eyebrow}</p>
        ) : null}
        <h1 className="font-display text-[1.75rem] font-medium leading-tight tracking-[-0.015em] text-fg md:text-[2.125rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="flex shrink-0 flex-wrap gap-2 max-sm:[&>*]:w-full">{action}</div>
      ) : null}
    </div>
  );
}
