import { cn } from "@/lib/utils";
import type { BadgeTone } from "@/lib/labels";

const toneClasses: Record<BadgeTone, string> = {
  sale: "border-terra/25 bg-terra-subtle text-terra-deep",
  rent: "border-zellige/25 bg-zellige-subtle text-zellige-dark",
  neutral: "border-line bg-mist text-stone-600 dark:bg-subtle dark:text-muted",
  success: "border-success/20 bg-success-soft text-success-text",
  warning: "border-warning/20 bg-warning-soft text-warning-text",
  danger: "border-danger/20 bg-danger-soft text-danger-text",
  info: "border-info/20 bg-info-soft text-info-text",
  feature: "border-line bg-surface text-fg shadow-xs"
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({ children, tone = "neutral", className, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-xs border px-1.5 py-0.5 text-xs font-semibold leading-4",
        toneClasses[tone],
        className
      )}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {children}
    </span>
  );
}
