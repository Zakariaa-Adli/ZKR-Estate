"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  label: string;
}

/** Underline tabs following the WAI-ARIA tabs pattern (automatic activation). */
export function Tabs({ tabs, active, onChange, label }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const focusAndSelect = (id: string) => {
    onChange(id);
    refs.current[id]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const isRtl = document.documentElement.dir === "rtl";
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = index + (isRtl ? -1 : 1);
    if (event.key === "ArrowLeft") nextIndex = index + (isRtl ? 1 : -1);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const clamped = (nextIndex + tabs.length) % tabs.length;
    const target = tabs[clamped];
    if (target) focusAndSelect(target.id);
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((tab, index) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zellige",
              selected
                ? "border-terra text-fg"
                : "border-transparent text-muted hover:border-line hover:text-fg"
            )}
          >
            {tab.label}
            {typeof tab.count === "number" ? (
              <span
                className={cn(
                  "tabular rounded-xs px-1.5 py-0.5 text-xs font-semibold",
                  selected ? "bg-terra-subtle text-terra-deep" : "bg-subtle text-muted"
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
