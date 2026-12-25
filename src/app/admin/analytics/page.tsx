import { Building2, TrendingUp, Users } from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartsGrid } from "@/components/dashboard/charts-grid";
import { propertyStatusLabel } from "@/lib/labels";

function getThirtyDaysAgo() {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
}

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

const statusBarClasses: Record<string, string> = {
  FOR_SALE: "bg-zellige dark:bg-zellige-light",
  FOR_RENT: "bg-terra dark:bg-[#E58A5F]",
  SOLD: "bg-stone-500 dark:bg-stone-300",
  RENTED: "bg-stone-400 dark:bg-stone-400"
};

export default async function AdminAnalyticsPage() {
  await auth();
  const { t } = await getTranslator();

  const thirtyDaysAgo = getThirtyDaysAgo();

  const [
    newProperties,
    newUsers,
    newMessages,
    newAppointments,
    propertiesByStatus,
    propertiesByCity,
    totalUsers,
    totalProperties
  ] = await Promise.all([
    prisma.property.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true }
    }),
    prisma.user.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true }
    }),
    prisma.message.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true }
    }),
    prisma.appointment.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true }
    }),
    prisma.property.groupBy({
      by: ["status"],
      _count: { _all: true }
    }),
    prisma.property.groupBy({
      by: ["city"],
      _count: { _all: true },
      orderBy: { _count: { city: "desc" } },
      take: 5
    }),
    prisma.user.count(),
    prisma.property.count()
  ]);

  const maxCity = Math.max(...propertiesByCity.map((c) => c._count._all), 1);

  return (
    <div className="space-y-6 md:space-y-8">
      <PageHeader
        eyebrow={t("Administration", "Administration", "الإدارة", "Administración")}
        title={t("Analytics", "Analytique", "التحليلات", "Analítica")}
        description={t("Growth and distribution on the platform over the last 30 days.", "Croissance et répartition sur la plateforme, sur les 30 derniers jours.", "النمو والتوزيع على المنصة خلال آخر 30 يومًا.", "Crecimiento y distribución en la plataforma durante los últimos 30 días.")}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("New accounts (30 d)", "Nouveaux comptes (30 j)", "حسابات جديدة (30 يومًا)", "Nuevas cuentas (30 d)")}
          value={newUsers.length}
          icon={Users}
          hint={t(`out of ${totalUsers} accounts in total`, `sur ${totalUsers} comptes au total`, `من أصل ${totalUsers} حسابًا`, `de ${totalUsers} cuentas en total`)}
        />
        <StatCard
          label={t("New properties (30 d)", "Nouveaux biens (30 j)", "عقارات جديدة (30 يومًا)", "Nuevos inmuebles (30 d)")}
          value={newProperties.length}
          icon={Building2}
          hint={t(
            `out of ${totalProperties} properties in total`,
            `sur ${totalProperties} biens au total`,
            `من أصل ${totalProperties} عقارًا`,
            `de ${totalProperties} inmuebles en total`
          )}
        />
        <StatCard
          label={t("Messages (30 d)", "Messages (30 j)", "رسائل (30 يومًا)", "Mensajes (30 d)")}
          value={newMessages.length}
          icon={TrendingUp}
        />
        <StatCard
          label={t("Appointments (30 d)", "Rendez-vous (30 j)", "مواعيد (30 يومًا)", "Citas (30 d)")}
          value={newAppointments.length}
          icon={TrendingUp}
        />
      </div>

      <ChartsGrid
        primary={{
          title: t("New properties", "Nouveaux biens", "عقارات جديدة", "Nuevos inmuebles"),
          description: t("Listings published per day over 30 days.", "Annonces publiées par jour sur 30 jours.", "الإعلانات المنشورة يوميًا خلال 30 يومًا.", "Anuncios publicados por día durante 30 días."),
          data: dailySeries(newProperties)
        }}
        secondary={{
          title: t("New accounts", "Nouveaux comptes", "حسابات جديدة", "Nuevas cuentas"),
          description: t("Sign-ups per day over 30 days.", "Inscriptions par jour sur 30 jours.", "التسجيلات يوميًا خلال 30 يومًا.", "Registros por día durante 30 días."),
          data: dailySeries(newUsers)
        }}
      />

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <section className="border-t-2 border-fg/80 pt-4" aria-labelledby="analytics-status">
          <h2 id="analytics-status" className="font-display text-[1.375rem] font-semibold leading-snug text-fg">
            {t("Properties by status", "Biens par statut", "العقارات حسب الحالة", "Inmuebles por estado")}
          </h2>
          {propertiesByStatus.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              {t("No published properties yet.", "Aucun bien publié pour le moment.", "لا توجد عقارات منشورة حاليًا.", "Aún no hay inmuebles publicados.")}
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {propertiesByStatus.map((row) => {
                const count = row._count._all;
                const pct =
                  totalProperties > 0 ? Math.round((count / totalProperties) * 100) : 0;
                return (
                  <li key={row.status}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-fg">
                        {propertyStatusLabel(row.status, t)}
                      </span>
                      <span className="tabular text-xs text-muted">
                        <bdi dir="ltr">
                          {count} ({pct}%)
                        </bdi>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-xs bg-subtle" aria-hidden="true">
                      <div
                        className={`h-full rounded-xs ${
                          statusBarClasses[row.status] ?? "bg-stone-500 dark:bg-stone-400"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="border-t-2 border-fg/80 pt-4" aria-labelledby="analytics-cities">
          <h2 id="analytics-cities" className="font-display text-[1.375rem] font-semibold leading-snug text-fg">
            {t("Main cities by number of properties", "Principales villes par nombre de biens", "أهم المدن حسب عدد العقارات", "Principales ciudades por número de inmuebles")}
          </h2>
          {propertiesByCity.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              {t("No published properties yet.", "Aucun bien publié pour le moment.", "لا توجد عقارات منشورة حاليًا.", "Aún no hay inmuebles publicados.")}
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {propertiesByCity.map((row) => {
                const count = row._count._all;
                return (
                  <li key={row.city}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-fg">{row.city}</span>
                      <span className="tabular text-xs text-muted">
                        <bdi dir="ltr">{count}</bdi>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-xs bg-subtle" aria-hidden="true">
                      <div
                        className="h-full rounded-xs bg-zellige dark:bg-zellige-light"
                        style={{ width: `${Math.round((count / maxCity) * 100)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
