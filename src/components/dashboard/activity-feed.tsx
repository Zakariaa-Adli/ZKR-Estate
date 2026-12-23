"use client";

import { CalendarDays, Heart, Home, MessageSquare, UserPlus } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { formatDateShort } from "@/lib/utils";

export type ActivityType = "property" | "appointment" | "message" | "favorite" | "user";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: Date | string;
}

const iconMap = {
  property: Home,
  appointment: CalendarDays,
  message: MessageSquare,
  favorite: Heart,
  user: UserPlus
} as const;

export function ActivityFeed({
  activities,
  emptyTitle,
  emptyDescription,
  className
}: {
  activities: ActivityItem[];
  emptyTitle: string;
  emptyDescription: string;
  className?: string;
}) {
  const { locale, t } = useLocale();

  return (
    <section
      aria-label={t("Activité récente", "النشاط الأخير")}
      className={
        className ??
        "surface-panel flex h-full flex-col p-5 sm:p-6"
      }
    >
      <h3 className="text-base font-semibold leading-6 text-fg">
        {t("Activité récente", "النشاط الأخير")}
      </h3>

      {activities.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span
            className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-muted"
            aria-hidden="true"
          >
            <MessageSquare className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-fg">{emptyTitle}</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-1">
          {activities.map((activity) => {
            const Icon = iconMap[activity.type];
            return (
              <li
                key={`${activity.type}-${activity.id}`}
                className="flex items-start gap-3 rounded-sm px-1 py-2.5"
              >
                <span
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-subtle text-zellige-dark"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-5 text-fg">{activity.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted">
                    {activity.description}
                  </p>
                </div>
                <time
                  dateTime={new Date(activity.timestamp).toISOString()}
                  className="shrink-0 pt-0.5 text-xs text-muted"
                >
                  {formatDateShort(activity.timestamp, locale)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
