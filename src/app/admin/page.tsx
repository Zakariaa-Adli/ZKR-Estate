import {
  Building2,
  CalendarDays,
  MessageSquare,
  ShieldCheck,
  UserCog,
  Users
} from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { PageHeader } from "@/components/ui/page-header";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartsGrid } from "@/components/dashboard/charts-grid";
import {
  ActivityFeed,
  type ActivityItem
} from "@/components/dashboard/activity-feed";
import { formatDate } from "@/lib/utils";

function dailySeries(records: { createdAt: Date }[], days = 30) {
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

export default async function AdminOverviewPage() {
  await auth();
  const { locale, t } = await getTranslator();

  let loadError = false;
  let totals = { users: 0, properties: 0, messages: 0, appointments: 0, agents: 0, admins: 0 };
  let propertySeries = Array<number>(30).fill(0);
  let appointmentSeries = Array<number>(30).fill(0);
  let activities: ActivityItem[] = [];

  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [
      users,
      properties,
      messages,
      appointments,
      agents,
      admins,
      recentProperties,
      recentAppointments,
      recentUsers,
      recentMessages
    ] = await Promise.all([
      prisma.user.count(),
      prisma.property.count(),
      prisma.message.count(),
      prisma.appointment.count(),
      prisma.user.count({ where: { role: "AGENT" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.property.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      }),
      prisma.appointment.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { id: true, name: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      prisma.message.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: {
          id: true,
          content: true,
          createdAt: true,
          sender: { select: { name: true } },
          receiver: { select: { name: true } }
        },
        orderBy: { createdAt: "desc" },
        take: 5
      })
    ]);

    totals = { users, properties, messages, appointments, agents, admins };
    propertySeries = dailySeries(recentProperties);
    appointmentSeries = dailySeries(recentAppointments);

    const recentPropertyRows = await prisma.property.findMany({
      select: { id: true, title: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5
    });
    const recentAppointmentRows = await prisma.appointment.findMany({
      select: {
        id: true,
        date: true,
        createdAt: true,
        property: { select: { title: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    });

    const items: ActivityItem[] = [
      ...recentPropertyRows.map((p) => ({
        id: p.id,
        type: "property" as const,
        title: t("Property published", "Bien publié", "عقار منشور", "Inmueble publicado"),
        description: p.title,
        timestamp: p.createdAt
      })),
      ...recentAppointmentRows.map((a) => ({
        id: a.id,
        type: "appointment" as const,
        title: t("Viewing request", "Demande de visite", "طلب زيارة", "Solicitud de visita"),
        description: `${a.property.title} — ${formatDate(a.date, locale, true)}`,
        timestamp: a.createdAt
      })),
      ...recentUsers.map((u) => ({
        id: u.id,
        type: "user" as const,
        title: t("New member", "Nouvel inscrit", "مستخدم جديد", "Nuevo usuario"),
        description: u.name,
        timestamp: u.createdAt
      })),
      ...recentMessages.map((m) => ({
        id: m.id,
        type: "message" as const,
        title: t(
          `Message from ${m.sender.name} to ${m.receiver.name}`,
          `Message de ${m.sender.name} à ${m.receiver.name}`,
          `رسالة من ${m.sender.name} إلى ${m.receiver.name}`,
          `Mensaje de ${m.sender.name} a ${m.receiver.name}`
        ),
        description: m.content.slice(0, 80),
        timestamp: m.createdAt
      }))
    ];

    activities = items
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 8);
  } catch (error) {
    loadError = true;
    console.error("Failed to load admin overview:", error);
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        eyebrow={t("Administration", "Administration", "الإدارة", "Administración")}
        title={t("Overview", "Vue d'ensemble", "نظرة عامة", "Vista general")}
        description={t("Real figures and recent activity across the whole platform.", "Chiffres réels et activité récente sur l'ensemble de la plateforme.", "أرقام حقيقية والنشاط الأخير على كامل المنصة.", "Cifras reales y actividad reciente en toda la plataforma.")}
      />

      {loadError ? (
        <Alert
          variant="error"
          title={t("Could not load statistics.", "Impossible de charger les statistiques.", "تعذّر تحميل الإحصائيات.", "No se pudieron cargar las estadísticas.")}
          action={
            <ButtonLink href="/admin" variant="secondary" size="sm">
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </ButtonLink>
          }
        >
          {t("The database is not available right now.", "La base de données n'est pas disponible pour le moment.", "قاعدة البيانات غير متاحة حاليًا.", "La base de datos no está disponible en este momento.")}
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label={t("Users", "Utilisateurs", "المستخدمون", "Usuarios")} value={totals.users} icon={Users} />
            <StatCard label={t("Properties", "Biens", "العقارات", "Inmuebles")} value={totals.properties} icon={Building2} />
            <StatCard
              label={t("Appointments", "Rendez-vous", "المواعيد", "Citas")}
              value={totals.appointments}
              icon={CalendarDays}
            />
            <StatCard label={t("Messages", "Messages", "الرسائل", "Mensajes")} value={totals.messages} icon={MessageSquare} />
            <StatCard label={t("Agents", "Agents", "الوكلاء", "Agentes")} value={totals.agents} icon={UserCog} />
            <StatCard
              label={t("Administrators", "Administrateurs", "المسؤولون", "Administradores")}
              value={totals.admins}
              icon={ShieldCheck}
            />
          </div>

          <ChartsGrid
            primary={{
              title: t("Published properties", "Biens publiés", "العقارات المنشورة", "Inmuebles publicados"),
              description: t("New listings in the last 30 days.", "Nouvelles annonces sur les 30 derniers jours.", "الإعلانات الجديدة خلال آخر 30 يومًا.", "Nuevos anuncios en los últimos 30 días."),
              data: propertySeries
            }}
            secondary={{
              title: t("Viewing requests", "Demandes de visite", "طلبات الزيارة", "Solicitudes de visita"),
              description: t("Requests created in the last 30 days.", "Demandes créées sur les 30 derniers jours.", "الطلبات المنشأة خلال آخر 30 يومًا.", "Solicitudes creadas en los últimos 30 días."),
              data: appointmentSeries
            }}
          />

          <ActivityFeed
            activities={activities}
            emptyTitle={t("No recent activity", "Aucune activité récente", "لا يوجد نشاط حديث", "Sin actividad reciente")}
            emptyDescription={t("New listings, sign-ups and requests will appear here.", "Les nouvelles annonces, inscriptions et demandes apparaîtront ici.", "ستظهر هنا الإعلانات والتسجيلات والطلبات الجديدة.", "Los nuevos anuncios, registros y solicitudes aparecerán aquí.")}
          />
        </>
      )}
    </div>
  );
}
