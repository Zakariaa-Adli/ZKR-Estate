"use client";

import { X } from "lucide-react";
import { useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { useDialogBehavior } from "@/components/ui/use-dialog";
import { useLocale } from "@/components/providers/locale-provider";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
  initialFocusSelector?: string;
}

const sizeClasses = {
  sm: "sm:max-w-[420px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]"
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  initialFocusSelector
}: ModalProps) {
  const { t } = useLocale();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useDialogBehavior(open, onClose, panelRef, initialFocusSelector);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="motion-overlay absolute inset-0 bg-[rgba(11,20,24,0.6)]"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "motion-dialog relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-lg border border-line bg-surface text-fg shadow-md sm:rounded-lg",
          sizeClasses[size],
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold leading-6 text-fg">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close", "Fermer", "إغلاق", "Cerrar")}
            className="-me-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-[calc(1.25rem_+_env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
          {children}
        </div>
        {footer ? (
          <div className="stack-safe border-t border-line bg-surface px-5 pt-4 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
