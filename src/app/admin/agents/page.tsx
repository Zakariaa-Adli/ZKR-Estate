import { Mail, Phone, Building2 } from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { PageHeader } from "@/components/ui/page-header";
import { Empty } from "@/components/ui/empty";
import { Avatar } from "@/components/ui/avatar";
import { formatDate } from "@/lib/utils";

export default async function AdminAgentsPage() {
  await auth();
  const { locale, t } = await getTranslator();

  const agents = await prisma.user.findMany({
    where: { role: "AGENT" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      createdAt: true,
      _count: { select: { properties: true } }
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "الإدارة")}
        title={t("Agents", "الوكلاء")}
        description={t(
          `${agents.length} compte(s) agent publient des biens sur la plateforme.`,
          `${agents.length} حساب وكيل ينشر عقارات على المنصة.`
        )}
      />

      {agents.length === 0 ? (
        <Empty
          icon={<Building2 className="h-6 w-6" />}
          title={t("Aucun agent pour le moment", "لا يوجد وكلاء حاليًا")}
          description={t(
            "Les comptes ayant le rôle AGENT apparaissent ici. L'attribution des rôles se fait dans la base de données.",
            "تظهر هنا الحسابات ذات دور AGENT. يتم منح الأدوار في قاعدة البيانات."
          )}
        />
      ) : (
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <li key={agent.id} className="border-t-2 border-fg/80 pt-4">
              <div className="flex items-center gap-3">
                <Avatar name={agent.name} src={agent.avatar} size={48} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-fg">{agent.name}</p>
                  <p className="truncate text-xs text-muted">
                    {t("Inscrit le", "مسجل منذ")} {formatDate(agent.createdAt, locale, false)}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <dt className="sr-only">{t("E-mail", "البريد الإلكتروني")}</dt>
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  <dd className="min-w-0 break-all text-fg">{agent.email}</dd>
                </div>
                {agent.phone ? (
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">{t("Téléphone", "الهاتف")}</dt>
                    <Phone className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    <dd className="text-fg">
                      <bdi dir="ltr">{agent.phone}</bdi>
                    </dd>
                  </div>
                ) : null}
              </dl>

              <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-sm text-muted">
                <Building2 className="h-4 w-4 shrink-0 text-zellige-dark dark:text-zellige-light" aria-hidden="true" />
                <span className="tabular font-semibold text-fg">
                  <bdi dir="ltr">{agent._count.properties}</bdi>
                </span>
                {agent._count.properties === 1
                  ? t("bien publié", "عقار منشور")
                  : t("biens publiés", "عقار منشور")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
