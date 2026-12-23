import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertVariant = "error" | "success" | "info" | "warning";

const styleMap: Record<AlertVariant, { box: string; icon: typeof Info }> = {
  error: {
    box: "border-danger/30 bg-danger-soft text-danger-text",
    icon: CircleAlert
  },
  success: {
    box: "border-success/30 bg-success-soft text-success-text",
    icon: CheckCircle2
  },
  info: {
    box: "border-info/25 bg-info-soft text-info-text",
    icon: Info
  },
  warning: {
    box: "border-warning/30 bg-warning-soft text-warning-text",
    icon: TriangleAlert
  }
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  action,
  onDismiss,
  dismissLabel = "Fermer",
  className
}: AlertProps) {
  const { box, icon: Icon } = styleMap[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-md border px-4 py-3 text-sm leading-relaxed",
        box,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-0.5")}>{children}</div> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="-me-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm hover:bg-black/5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
