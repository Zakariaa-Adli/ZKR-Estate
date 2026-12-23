import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
  className?: string;
}

/** Flat editorial stat: label, numeric value, optional factual hint. No trend deltas. */
export function StatCard({ label, value, icon: Icon, hint, className }: StatCardProps) {
  return (
    <div className={cn("surface-panel flex flex-col p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-semibold text-muted">{label}</p>
        <span
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-subtle text-zellige-dark"
          aria-hidden="true"
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="tabular mt-2 text-[1.75rem] font-semibold leading-none text-fg sm:text-3xl">
        <bdi dir="ltr">{value}</bdi>
      </p>
      {hint ? <p className="mt-2 text-xs leading-5 text-muted">{hint}</p> : null}
    </div>
  );
}
