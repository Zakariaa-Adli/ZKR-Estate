"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/providers/locale-provider";

type ToastVariant = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextType {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const variantStyles: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; classes: string; iconClasses: string }
> = {
  success: {
    icon: CheckCircle2,
    classes: "border-success/30",
    iconClasses: "text-success"
  },
  error: {
    icon: XCircle,
    classes: "border-danger/30",
    iconClasses: "text-danger"
  },
  info: {
    icon: Info,
    classes: "border-zellige/30",
    iconClasses: "text-zellige"
  }
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      const id = Math.random().toString(36).slice(2, 10);
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      window.setTimeout(
        () => setToasts((prev) => prev.filter((t) => t.id !== id)),
        variant === "error" ? 8000 : 5000
      );
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        role="region"
        aria-label={t("Notifications", "Notifications", "الإشعارات", "Notificaciones")}
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col gap-2 sm:inset-x-auto sm:bottom-6 sm:end-6 sm:top-auto sm:w-full sm:max-w-sm"
      >
        {toasts.map((toast) => {
          const { icon: Icon, classes, iconClasses } = variantStyles[toast.variant];
          return (
            <div
              key={toast.id}
              role={toast.variant === "error" ? "alert" : "status"}
              className={cn(
                "motion-card pointer-events-auto flex items-start gap-3 rounded-md border bg-surface p-4 text-fg shadow-md",
                classes
              )}
            >
              <Icon
                className={cn("mt-0.5 h-5 w-5 shrink-0", iconClasses)}
                aria-hidden="true"
              />
              <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="-m-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg"
                aria-label={t("Dismiss notification", "Fermer la notification", "إغلاق الإشعار", "Cerrar la notificación")}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
