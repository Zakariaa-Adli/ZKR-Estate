import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { Mail, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminHelpPage() {
  await auth();
  const { t } = await getTranslator();

  let supportEmail = "support@zkrestate.com";
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" }
    });
    supportEmail = settings?.supportEmail ?? supportEmail;
  } catch (error) {
    console.error("Failed to load support settings:", error);
  }

  const faqs = [
    {
      q: t(
        "Comment attribuer le rôle Agent ou Admin à un utilisateur ?",
        "كيف أمنح دور وكيل أو مسؤول لمستخدم؟"
      ),
      a: t(
        "La modification des rôles n'est pas disponible dans l'interface d'administration. Elle se fait directement dans la base de données (champ role). L'utilisateur doit se reconnecter pour obtenir une nouvelle session avec le rôle mis à jour.",
        "تعديل الأدوار غير متاح في واجهة الإدارة. يتم مباشرة في قاعدة البيانات (حقل role). يجب على المستخدم إعادة تسجيل الدخول للحصول على جلسة جديدة بالدور المحدّث."
      )
    },
    {
      q: t(
        "Une annonce semble incorrecte ou inappropriée, que faire ?",
        "يبدو أن إعلانًا غير صحيح أو غير مناسب، ماذا أفعل؟"
      ),
      a: t(
        "Ouvrez Biens, retrouvez l'annonce puis supprimez-la. Cette action est définitive : l'agent devra recréer l'annonce si nécessaire.",
        "افتح العقارات، واعثر على الإعلان ثم احذفه. هذا الإجراء نهائي: سيضطر الوكيل إلى إعادة إنشاء الإعلان عند الحاجة."
      )
    },
    {
      q: t(
        "Où voir l'activité et les chiffres de la plateforme ?",
        "أين أرى النشاط وأرقام المنصة؟"
      ),
      a: t(
        "La Vue d'ensemble affiche les totaux réels et une activité récente limitée à 30 jours. Analytique détaille les nouveaux comptes et biens sur 30 jours, la répartition par statut et les principales villes.",
        "تعرض النظرة العامة الإجماليات الحقيقية والنشاط الأخير خلال 30 يومًا. تفصّل التحليلات الحسابات والعقارات الجديدة خلال 30 يومًا، والتوزيع حسب الحالة وأهم المدن."
      )
    },
    {
      q: t(
        "Comment traiter les demandes de visite ?",
        "كيف أتعامل مع طلبات الزيارة؟"
      ),
      a: t(
        "Dans Rendez-vous, chaque demande en attente peut être confirmée ou annulée. Un rendez-vous confirmé à venir peut aussi être annulé.",
        "في المواعيد، يمكن تأكيد كل طلب قيد الانتظار أو إلغاؤه. كما يمكن إلغاء موعد مؤكد قادم."
      )
    },
    {
      q: t(
        "Le mode maintenance est-il actif pour les visiteurs ?",
        "هل وضع الصيانة مفعّل للزوار؟"
      ),
      a: t(
        "Le réglage est enregistré dans Paramètres, mais aucun écran de maintenance n'est encore appliqué automatiquement aux visiteurs. Ne comptez pas sur cette option pour fermer le site pour le moment.",
        "يتم حفظ الإعداد في الإعدادات، لكن لا تُطبَّق أي شاشة صيانة تلقائيًا على الزوار بعد. لا تعتمد على هذا الخيار لإغلاق الموقع حاليًا."
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "الإدارة")}
        title={t("Aide et support", "المساعدة والدعم")}
        description={t(
          "Réponses aux questions courantes sur les fonctions réellement disponibles.",
          "أجوبة عن الأسئلة الشائعة حول الوظائف المتاحة فعليًا."
        )}
      />

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <section aria-label={t("Questions fréquentes", "الأسئلة الشائعة")} className="border-t-2 border-fg/80 lg:col-span-2">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group border-b border-line py-4 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-fg">
                {faq.q}
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border border-line text-muted transition-transform duration-fast group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{faq.a}</p>
            </details>
          ))}
        </section>

        <div className="space-y-8">
          <section className="border-t-2 border-fg/80 pt-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Mail className="h-4 w-4 text-zellige-dark dark:text-zellige-light" aria-hidden="true" />
              {t("Besoin de plus d'aide ?", "تحتاج مزيدًا من المساعدة؟")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t(
                "Adressez-vous à l'adresse de support configurée dans les paramètres du site.",
                "تواصل مع عنوان الدعم المُعدّ في إعدادات الموقع."
              )}
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="mt-4 inline-flex min-h-11 items-center break-all text-sm font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light"
            >
              {supportEmail}
            </a>
          </section>

          <section className="border-t-2 border-fg/80 pt-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Compass className="h-4 w-4 text-zellige-dark dark:text-zellige-light" aria-hidden="true" />
              {t("Où trouver quoi", "أين تجد كل شيء")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>
                {t("Annonces et modération", "الإعلانات والإشراف")} →{" "}
                <span className="font-medium text-fg">{t("Biens", "العقارات")}</span>
              </li>
              <li>
                {t("Comptes et rôles", "الحسابات والأدوار")} →{" "}
                <span className="font-medium text-fg">{t("Utilisateurs", "المستخدمون")}</span>
              </li>
              <li>
                {t("Comptes agents", "حسابات الوكلاء")} →{" "}
                <span className="font-medium text-fg">{t("Agents", "الوكلاء")}</span>
              </li>
              <li>
                {t("Configuration du site", "إعدادات الموقع")} →{" "}
                <span className="font-medium text-fg">{t("Paramètres", "الإعدادات")}</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
