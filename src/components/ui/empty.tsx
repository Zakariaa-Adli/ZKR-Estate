import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function Empty({ title, description, icon, action, className }: EmptyProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start rounded-none border-t-2 border-fg/80 px-0 py-9 text-start sm:py-11",
        className
      )}
    >
      <span className="mb-4 inline-flex text-muted" aria-hidden="true">
        {icon ?? <Inbox className="h-7 w-7" />}
      </span>
      <h3 className="font-display text-[1.5rem] font-semibold leading-snug tracking-[-0.01em] text-fg">
        {title}
      </h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
