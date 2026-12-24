import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
  className?: string;
}

/** Editorial ledger figure: top rule, label, large serif value, factual hint. */
export function StatCard({ label, value, icon: Icon, hint, className }: StatCardProps) {
  return (
    <div className={cn("flex flex-col border-t-2 border-fg/80 pt-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-semibold leading-5 text-muted">{label}</p>
        <Icon className="h-[18px] w-[18px] shrink-0 text-muted" aria-hidden="true" />
      </div>
      <p className="tabular mt-3 font-display text-[2.5rem] font-semibold leading-none tracking-[-0.015em] text-fg sm:text-[2.75rem]">
        <bdi dir="ltr">{value}</bdi>
      </p>
      {hint ? (
        <p className="mt-3 border-t border-line pt-2 text-xs leading-5 text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
