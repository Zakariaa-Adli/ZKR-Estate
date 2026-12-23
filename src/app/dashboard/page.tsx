import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Heart,
  MessageSquare
} from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { PageHeader } from "@/components/ui/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartsGrid } from "@/components/dashboard/charts-grid";
import {
  ActivityFeed,
  type ActivityItem
} from "@/components/dashboard/activity-feed";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { AccountCard } from "@/components/dashboard/account-card";
import { appointmentStatusMeta } from "@/lib/labels";
import { formatDate } from "@/lib/utils";
import type { SessionUser } from "@/types";

function dailySeries(records: { createdAt: Date | string }[], days = 30) {
  const data = Array<number>(days).fill(0);
  const now = Date.now();
  records.forEach((record) => {
    const diff = Math.floor(
      (now - new Date(record.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff >= 0 && diff < days) {
      data[days - 1 - diff] += 1;
    }
  });
  return data;
}

type NextAppointment = {
  id: string;
  date: Date;
  status: string;
  property: { title: string; city: string };
} | null;

export default async function DashboardOverviewPage() {
  const session = await auth();
  const user = session?.user as SessionUser;
  const { locale, t } = await getTranslator();

  const isAgent = user.role === "AGENT" || user.role === "ADMIN";
  const isAdmin = user.role === "ADMIN";
  const firstName = user.name.split(/\s+/)[0] || user.name;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const scopeAppointments = isAgent ? { property: { agentId: user.id } } : { userId: user.id };
  const scopeProperties = isAgent ? { agentId: user.id } : { agentId: "__none__" };

  let loadError = false;
  let favoritesCount = 0;
  let messagesCount = 0;
  let appointmentsCount = 0;
  let pendingAppointments = 0;
  let propertiesCount = 0;
  let activePropertiesCount = 0;
  let nextAppointment: NextAppointment = null;
  let activities: ActivityItem[] = [];
  let primarySeries = Array<number>(30).fill(0);
  let secondarySeries = Array<number>(30).fill(0);

  try {
    const [
      favCount,
      msgCount,
      apptCount,
      pendingCount,
      propCount,
      activeCount,
      nextAppt,
      recentProperties,
      recentAppointments,
      recentMessages,
      recentFavorites,
      propertySeriesRecords,
      appointmentSeriesRecords
    ] = await Promise.all([
      prisma.favorite.count({ where: { userId: user.id } }),
      prisma.message.count({
        where: { OR: [{ senderId: user.id }, { receiverId: user.id }] }
      }),
      prisma.appointment.count({ where: scopeAppointments }),
      prisma.appointment.count({
        where: { ...scopeAppointments, status: "PENDING" }
      }),
      prisma.property.count({ where: scopeProperties }),
      prisma.property.count({
        where: { ...scopeProperties, status: { in: ["FOR_SALE", "FOR_RENT"] } }
      }),
      prisma.appointment.findFirst({
        where: {
          ...scopeAppointments,
          date: { gte: now },
          status: { in: ["PENDING", "CONFIRMED"] }
        },
        orderBy: { date: "asc" },
        select: {
          id: true,
          date: true,
          status: true,
          property: { select: { title: true, city: true } }
        }
      }),
      isAgent
        ? prisma.property.findMany({
            where: scopeProperties,
            select: { id: true, title: true, createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 5
          })
        : Promise.resolve([]),
      prisma.appointment.findMany({
        where: scopeAppointments,
        select: {
          id: true,
          date: true,
          status: true,
          createdAt: true,
          property: { select: { title: true } }
        },
        orderBy: { date: "desc" },
        take: 5
      }),
      prisma.message.findMany({
        where: { OR: [{ senderId: user.id }, { receiverId: user.id }] },
        select: {
          id: true,
          content: true,
          createdAt: true,
          sender: { select: { name: true } },
          receiver: { select: { name: true } }
        },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      prisma.favorite.findMany({
        where: { userId: user.id },
        select: {
          id: true,
          createdAt: true,
          property: { select: { title: true } }
        },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      prisma.property.findMany({
        where: { ...scopeProperties, createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      }),
      prisma.appointment.findMany({
        where: { ...scopeAppointments, createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      })
    ]);

    favoritesCount = favCount;
    messagesCount = msgCount;
    appointmentsCount = apptCount;
    pendingAppointments = pendingCount;
    propertiesCount = propCount;
    activePropertiesCount = activeCount;
    nextAppointment = nextAppt;

    if (isAgent) {
      primarySeries = dailySeries(propertySeriesRecords);
      secondarySeries = dailySeries(appointmentSeriesRecords);
    } else {
      const favoriteSeriesRecords = recentFavorites.length > 0 || favCount > 0
        ? await prisma.favorite.findMany({
            where: { userId: user.id, createdAt: { gte: thirtyDaysAgo } },
            select: { createdAt: true }
          })
        : [];
      primarySeries = dailySeries(favoriteSeriesRecords);
      secondarySeries = dailySeries(appointmentSeriesRecords);
    }

    const items: ActivityItem[] = [
      ...recentProperties.map((p) => ({
        id: p.id,
        type: "property" as const,
        title: t("Bien publié", "عقار منشور"),
        description: p.title,
        timestamp: p.createdAt
      })),
      ...recentAppointments.map((a) => ({
        id: a.id,
        type: "appointment" as const,
        title: isAgent
          ? t("Demande de visite", "طلب زيارة")
          : t("Rendez-vous", "موعد"),
        description: `${a.property.title} — ${formatDate(a.date, locale, true)}`,
        timestamp: a.createdAt
      })),
      ...recentMessages.map((m) => ({
        id: m.id,
        type: "message" as const,
        title:
          m.sender.name === user.name
            ? t(`Message à ${m.receiver.name}`, `رسالة إلى ${m.receiver.name}`)
            : t(`Message de ${m.sender.name}`, `رسالة من ${m.sender.name}`),
        description: m.content.slice(0, 80),
        timestamp: m.createdAt
      })),
      ...recentFavorites.map((f) => ({
        id: f.id,
        type: "favorite" as const,
        title: t("Bien ajouté aux favoris", "عقار أُضيف إلى المفضلة"),
        description: f.property.title,
        timestamp: f.createdAt
      }))
    ];

    activities = items
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 6);
  } catch (error) {
    loadError = true;
    console.error("Failed to load dashboard overview:", error);
  }

  const nextAppointmentMeta = nextAppointment
    ? appointmentStatusMeta(nextAppointment.status)
    : null;

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        eyebrow={formatDate(now, locale, false)}
        title={t(`Bonjour, ${firstName}`, `مرحبًا، ${firstName}`)}
        description={
          isAgent
            ? t(
                "Suivez vos annonces, les demandes de visite et vos échanges.",
                "تابع إعلاناتك وطلبات الزيارة ومراسلاتك."
              )
            : t(
                "Retrouvez vos favoris, vos rendez-vous et vos messages.",
                "اعثر على مفضلتك ومواعيدك ورسائلك."
              )
        }
        action={
          isAdmin ? (
            <ButtonLink href="/admin" variant="secondary">
              {t("Espace administrateur", "مساحة الإدارة")}
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </ButtonLink>
          ) : undefined
        }
      />

      {loadError ? (
        <Alert
          variant="error"
          title={t("Impossible de charger votre tableau de bord.", "تعذّر تحميل لوحة التحكم.")}
          action={
            <ButtonLink href="/dashboard" variant="secondary" size="sm">
              {t("Réessayer", "إعادة المحاولة")}
            </ButtonLink>
          }
        >
          {t(
            "La base de données n'est pas disponible pour le moment. Réessayez dans quelques instants.",
            "قاعدة البيانات غير متاحة حاليًا. أعد المحاولة بعد قليل."
          )}
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isAgent ? (
              <>
                <StatCard
                  label={t("Mes biens", "عقاراتي")}
                  value={propertiesCount}
                  icon={Building2}
                  hint={t(
                    `${activePropertiesCount} en vente ou location`,
                    `${activePropertiesCount} للبيع أو الكراء`
                  )}
                />
                <StatCard
                  label={t("Demandes de visite", "طلبات الزيارة")}
                  value={appointmentsCount}
                  icon={CalendarDays}
                  hint={t(
                    `${pendingAppointments} en attente`,
                    `${pendingAppointments} قيد الانتظار`
                  )}
                />
                <StatCard
                  label={t("Messages", "الرسائل")}
                  value={messagesCount}
                  icon={MessageSquare}
                  hint={t("Envoyés et reçus", "مرسلة ومستلمة")}
                />
                <StatCard
                  label={t("Favoris", "المفضلة")}
                  value={favoritesCount}
                  icon={Heart}
                  hint={t("Biens enregistrés", "عقارات محفوظة")}
                />
              </>
            ) : (
              <>
                <StatCard
                  label={t("Favoris", "المفضلة")}
                  value={favoritesCount}
                  icon={Heart}
                  hint={t("Biens enregistrés", "عقارات محفوظة")}
                />
                <StatCard
                  label={t("Rendez-vous", "المواعيد")}
                  value={appointmentsCount}
                  icon={CalendarDays}
                  hint={t(
                    `${pendingAppointments} en attente`,
                    `${pendingAppointments} قيد الانتظار`
                  )}
                />
                <StatCard
                  label={t("Messages", "الرسائل")}
                  value={messagesCount}
                  icon={MessageSquare}
                  hint={t("Envoyés et reçus", "مرسلة ومستلمة")}
                />
              </>
            )}
          </div>

          {nextAppointment && nextAppointmentMeta ? (
            <section
              aria-label={t("Prochain rendez-vous", "الموعد القادم")}
              className="flex flex-col gap-3 border-s-[3px] border-s-terra bg-ink-atl p-5 text-on-ink sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-on-ink-muted">
                  {t("Prochaine visite", "الزيارة القادمة")}
                </p>
                <p className="mt-1 truncate font-display text-xl font-medium text-on-ink">
                  {nextAppointment.property.title}
                </p>
                <p className="mt-0.5 text-sm text-on-ink-muted">
                  <bdi>{formatDate(nextAppointment.date, locale, true)}</bdi> ·{" "}
                  {nextAppointment.property.city}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Badge tone={nextAppointmentMeta.tone}>
                  {t(nextAppointmentMeta.fr, nextAppointmentMeta.ar)}
                </Badge>
                <Link
                  href="/dashboard/appointments"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-on-ink underline decoration-on-ink/40 underline-offset-4 hover:decoration-on-ink"
                >
                  {t("Voir", "عرض")}
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : null}

          <ChartsGrid
            primary={
              isAgent
                ? {
                    title: t("Biens publiés", "العقارات المنشورة"),
                    description: t(
                      "Vos nouvelles annonces sur les 30 derniers jours.",
                      "إعلاناتك الجديدة خلال آخر 30 يومًا."
                    ),
                    data: primarySeries
                  }
                : {
                    title: t("Favoris ajoutés", "المفضلة المضافة"),
                    description: t(
                      "Biens enregistrés sur les 30 derniers jours.",
                      "العقارات المحفوظة خلال آخر 30 يومًا."
                    ),
                    data: primarySeries
                  }
            }
            secondary={
              isAgent
                ? {
                    title: t("Demandes de visite", "طلبات الزيارة"),
                    description: t(
                      "Demandes reçues sur les 30 derniers jours.",
                      "الطلبات المستلمة خلال آخر 30 يومًا."
                    ),
                    data: secondarySeries
                  }
                : {
                    title: t("Rendez-vous demandés", "المواعيد المطلوبة"),
                    description: t(
                      "Demandes de visite sur les 30 derniers jours.",
                      "طلبات الزيارة خلال آخر 30 يومًا."
                    ),
                    data: secondarySeries
                  }
            }
          />

          <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            <div className="lg:col-span-2">
              <ActivityFeed
                activities={activities}
                emptyTitle={t("Aucune activité récente", "لا يوجد نشاط حديث")}
                emptyDescription={t(
                  "Vos actions et celles liées à vos biens apparaîtront ici.",
                  "ستظهر هنا إجراءاتك والإجراءات المرتبطة بعقاراتك."
                )}
              />
            </div>
            <div className="space-y-4 lg:space-y-5">
              <QuickActions isAgent={isAgent} />
              <AccountCard user={user} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
