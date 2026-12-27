"use client";

import { TriangleAlert } from "lucide-react";
import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useDialogBehavior } from "@/components/ui/use-dialog";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  destructive = false,
  loading = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useDialogBehavior(open, () => {
    if (!loading) onCancel();
  }, panelRef, '[data-confirm-cancel="true"]');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="motion-overlay absolute inset-0 bg-[rgba(11,20,24,0.6)]"
        aria-hidden="true"
        onClick={() => {
          if (!loading) onCancel();
        }}
      />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="motion-dialog relative z-10 w-full rounded-t-lg border border-line bg-surface p-5 text-fg shadow-md sm:max-w-[420px] sm:rounded-lg sm:p-6"
      >
        <div
          className={cn(
            "mb-4 flex h-11 w-11 items-center justify-center rounded-full",
            destructive
              ? "bg-danger-soft text-danger"
              : "bg-zellige-subtle text-zellige-dark"
          )}
          aria-hidden="true"
        >
          <TriangleAlert className="h-5 w-5" />
        </div>
        <h2 id={titleId} className="text-lg font-semibold leading-6 text-fg">
          {title}
        </h2>
        <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
            data-confirm-cancel="true"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
