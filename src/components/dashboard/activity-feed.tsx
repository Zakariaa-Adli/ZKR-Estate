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
      aria-label={t("Recent activity", "Activité récente", "النشاط الأخير", "Actividad reciente")}
      className={
        className ??
        "flex h-full flex-col border-t-2 border-fg/80 pt-4"
      }
    >
      <h3 className="font-display text-[1.375rem] font-semibold leading-snug text-fg">
        {t("Recent activity", "Activité récente", "النشاط الأخير", "Actividad reciente")}
      </h3>

      {activities.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-start border-t border-line py-8 text-start">
          <MessageSquare className="mb-3 h-6 w-6 text-muted" aria-hidden="true" />
          <p className="text-sm font-semibold text-fg">{emptyTitle}</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {activities.map((activity) => {
            const Icon = iconMap[activity.type];
            return (
              <li
                key={`${activity.type}-${activity.id}`}
                className="flex items-start gap-3 py-3.5"
              >
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0 text-zellige dark:text-zellige-light"
                  aria-hidden="true"
                />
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
