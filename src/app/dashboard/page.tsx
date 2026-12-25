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
      const slot = days - 1 - diff;
      data[slot] = (data[slot] ?? 0) + 1;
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
        title: t("Property published", "Bien publié", "عقار منشور", "Inmueble publicado"),
        description: p.title,
        timestamp: p.createdAt
      })),
      ...recentAppointments.map((a) => ({
        id: a.id,
        type: "appointment" as const,
        title: isAgent
          ? t("Viewing request", "Demande de visite", "طلب زيارة", "Solicitud de visita")
          : t("Appointments", "Rendez-vous", "موعد", "Citas"),
        description: `${a.property.title} — ${formatDate(a.date, locale, true)}`,
        timestamp: a.createdAt
      })),
      ...recentMessages.map((m) => ({
        id: m.id,
        type: "message" as const,
        title:
          m.sender.name === user.name
            ? t(`Message to ${m.receiver.name}`, `Message à ${m.receiver.name}`, `رسالة إلى ${m.receiver.name}`, `Mensaje a ${m.receiver.name}`)
            : t(`Message from ${m.sender.name}`, `Message de ${m.sender.name}`, `رسالة من ${m.sender.name}`, `Mensaje de ${m.sender.name}`),
        description: m.content.slice(0, 80),
        timestamp: m.createdAt
      })),
      ...recentFavorites.map((f) => ({
        id: f.id,
        type: "favorite" as const,
        title: t("Property added to favorites", "Bien ajouté aux favoris", "عقار أُضيف إلى المفضلة", "Inmueble añadido a favoritos"),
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
        title={t(`Hello, ${firstName}`, `Bonjour, ${firstName}`, `مرحبًا، ${firstName}`, `Hola, ${firstName}`)}
        description={
          isAgent
            ? t("Track your listings, viewing requests and conversations.", "Suivez vos annonces, les demandes de visite et vos échanges.", "تابع إعلاناتك وطلبات الزيارة ومراسلاتك.", "Sigue tus anuncios, solicitudes de visita y conversaciones.")
            : t("Find your favorites, appointments and messages.", "Retrouvez vos favoris, vos rendez-vous et vos messages.", "اعثر على مفضلتك ومواعيدك ورسائلك.", "Encuentra tus favoritos, tus citas y tus mensajes.")
        }
        action={
          isAdmin ? (
            <ButtonLink href="/admin" variant="secondary">
              {t("Admin area", "Espace administrateur", "مساحة الإدارة", "Área de administración")}
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </ButtonLink>
          ) : undefined
        }
      />

      {loadError ? (
        <Alert
          variant="error"
          title={t("Could not load your dashboard.", "Impossible de charger votre tableau de bord.", "تعذّر تحميل لوحة التحكم.", "No se pudo cargar tu panel.")}
          action={
            <ButtonLink href="/dashboard" variant="secondary" size="sm">
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </ButtonLink>
          }
        >
          {t("The database is not available right now. Try again in a moment.", "La base de données n'est pas disponible pour le moment. Réessayez dans quelques instants.", "قاعدة البيانات غير متاحة حاليًا. أعد المحاولة بعد قليل.", "La base de datos no está disponible en este momento. Inténtalo de nuevo en unos instantes.")}
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isAgent ? (
              <>
                <StatCard
                  label={t("My properties", "Mes biens", "عقاراتي", "Mis inmuebles")}
                  value={propertiesCount}
                  icon={Building2}
                  hint={t(
                    `${activePropertiesCount} for sale or rent`,
                    `${activePropertiesCount} en vente ou location`,
                    `${activePropertiesCount} للبيع أو الكراء`,
                    `${activePropertiesCount} en venta o alquiler`
                  )}
                />
                <StatCard
                  label={t("Viewing requests", "Demandes de visite", "طلبات الزيارة", "Solicitudes de visita")}
                  value={appointmentsCount}
                  icon={CalendarDays}
                  hint={t(
                    `${pendingAppointments} pending`,
                    `${pendingAppointments} en attente`,
                    `${pendingAppointments} قيد الانتظار`,
                    `${pendingAppointments} pendientes`
                  )}
                />
                <StatCard
                  label={t("Messages", "Messages", "الرسائل", "Mensajes")}
                  value={messagesCount}
                  icon={MessageSquare}
                  hint={t("Sent and received", "Envoyés et reçus", "مرسلة ومستلمة", "Enviados y recibidos")}
                />
                <StatCard
                  label={t("Favorites", "Favoris", "المفضلة", "Favoritos")}
                  value={favoritesCount}
                  icon={Heart}
                  hint={t("Saved properties", "Biens enregistrés", "عقارات محفوظة", "Inmuebles guardados")}
                />
              </>
            ) : (
              <>
                <StatCard
                  label={t("Favorites", "Favoris", "المفضلة", "Favoritos")}
                  value={favoritesCount}
                  icon={Heart}
                  hint={t("Saved properties", "Biens enregistrés", "عقارات محفوظة", "Inmuebles guardados")}
                />
                <StatCard
                  label={t("Appointments", "Rendez-vous", "المواعيد", "Citas")}
                  value={appointmentsCount}
                  icon={CalendarDays}
                  hint={t(
                    `${pendingAppointments} pending`,
                    `${pendingAppointments} en attente`,
                    `${pendingAppointments} قيد الانتظار`,
                    `${pendingAppointments} pendientes`
                  )}
                />
                <StatCard
                  label={t("Messages", "Messages", "الرسائل", "Mensajes")}
                  value={messagesCount}
                  icon={MessageSquare}
                  hint={t("Sent and received", "Envoyés et reçus", "مرسلة ومستلمة", "Enviados y recibidos")}
                />
              </>
            )}
          </div>

          {nextAppointment && nextAppointmentMeta ? (
            <section
              aria-label={t("Next appointment", "Prochain rendez-vous", "الموعد القادم", "Próxima cita")}
              className="flex flex-col gap-3 border-s-[3px] border-s-terra bg-ink-atl p-5 text-on-ink sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-on-ink-muted">
                  {t("Next viewing", "Prochaine visite", "الزيارة القادمة", "Próxima visita")}
                </p>
                <p className="mt-1 truncate font-display text-xl font-semibold text-on-ink">
                  {nextAppointment.property.title}
                </p>
                <p className="mt-0.5 text-sm text-on-ink-muted">
                  <bdi>{formatDate(nextAppointment.date, locale, true)}</bdi> ·{" "}
                  {nextAppointment.property.city}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Badge tone={nextAppointmentMeta.tone}>
                  {t(nextAppointmentMeta.en, nextAppointmentMeta.fr, nextAppointmentMeta.ar, nextAppointmentMeta.es)}
                </Badge>
                <Link
                  href="/dashboard/appointments"
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-on-ink underline decoration-on-ink/40 underline-offset-4 hover:decoration-on-ink"
                >
                  {t("View", "Voir", "عرض", "Ver")}
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : null}

          <ChartsGrid
            primary={
              isAgent
                ? {
                    title: t("Published properties", "Biens publiés", "العقارات المنشورة", "Inmuebles publicados"),
                    description: t("Your new listings in the last 30 days.", "Vos nouvelles annonces sur les 30 derniers jours.", "إعلاناتك الجديدة خلال آخر 30 يومًا.", "Tus nuevos anuncios en los últimos 30 días."),
                    data: primarySeries
                  }
                : {
                    title: t("Added favorites", "Favoris ajoutés", "المفضلة المضافة", "Favoritos añadidos"),
                    description: t("Saved properties in the last 30 days.", "Biens enregistrés sur les 30 derniers jours.", "العقارات المحفوظة خلال آخر 30 يومًا.", "Inmuebles guardados en los últimos 30 días."),
                    data: primarySeries
                  }
            }
            secondary={
              isAgent
                ? {
                    title: t("Viewing requests", "Demandes de visite", "طلبات الزيارة", "Solicitudes de visita"),
                    description: t("Requests received in the last 30 days.", "Demandes reçues sur les 30 derniers jours.", "الطلبات المستلمة خلال آخر 30 يومًا.", "Solicitudes recibidas en los últimos 30 días."),
                    data: secondarySeries
                  }
                : {
                    title: t("Requested appointments", "Rendez-vous demandés", "المواعيد المطلوبة", "Citas solicitadas"),
                    description: t("Viewing requests in the last 30 days.", "Demandes de visite sur les 30 derniers jours.", "طلبات الزيارة خلال آخر 30 يومًا.", "Solicitudes de visita en los últimos 30 días."),
                    data: secondarySeries
                  }
            }
          />

          <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            <div className="lg:col-span-2">
              <ActivityFeed
                activities={activities}
                emptyTitle={t("No recent activity", "Aucune activité récente", "لا يوجد نشاط حديث", "Sin actividad reciente")}
                emptyDescription={t("Your actions and those related to your properties will appear here.", "Vos actions et celles liées à vos biens apparaîtront ici.", "ستظهر هنا إجراءاتك والإجراءات المرتبطة بعقاراتك.", "Tus acciones y las relacionadas con tus inmuebles aparecerán aquí.")}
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
