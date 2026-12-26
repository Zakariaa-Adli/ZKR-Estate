import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { CONTACT_EMAIL } from "@/lib/i18n";
import { Mail, Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminHelpPage() {
  await auth();
  const { t } = await getTranslator();

  let supportEmail = CONTACT_EMAIL;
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
      q: t("How do I give a user the Agent or Admin role?", "Comment attribuer le rôle Agent ou Admin à un utilisateur ?", "كيف أمنح دور وكيل أو مسؤول لمستخدم؟", "¿Cómo asigno el rol de Agente o Administrador a un usuario?"),
      a: t("Role changes are not available in the admin interface. They are made directly in the database (role field). The user must sign in again to get a new session with the updated role.", "La modification des rôles n'est pas disponible dans l'interface d'administration. Elle se fait directement dans la base de données (champ role). L'utilisateur doit se reconnecter pour obtenir une nouvelle session avec le rôle mis à jour.", "تعديل الأدوار غير متاح في واجهة الإدارة. يتم مباشرة في قاعدة البيانات (حقل role). يجب على المستخدم إعادة تسجيل الدخول للحصول على جلسة جديدة بالدور المحدّث.", "El cambio de roles no está disponible en la interfaz de administración. Se realiza directamente en la base de datos (campo role). El usuario debe volver a iniciar sesión para obtener una sesión nueva con el rol actualizado.")
    },
    {
      q: t("A listing seems incorrect or inappropriate, what should I do?", "Une annonce semble incorrecte ou inappropriée, que faire ?", "يبدو أن إعلانًا غير صحيح أو غير مناسب، ماذا أفعل؟", "Un anuncio parece incorrecto o inapropiado, ¿qué debo hacer?"),
      a: t("Open Properties, find the listing and delete it. This action is permanent: the agent will have to recreate the listing if needed.", "Ouvrez Biens, retrouvez l'annonce puis supprimez-la. Cette action est définitive : l'agent devra recréer l'annonce si nécessaire.", "افتح العقارات، واعثر على الإعلان ثم احذفه. هذا الإجراء نهائي: سيضطر الوكيل إلى إعادة إنشاء الإعلان عند الحاجة.", "Abre Inmuebles, encuentra el anuncio y elimínalo. Esta acción es definitiva: el agente tendrá que volver a crear el anuncio si es necesario.")
    },
    {
      q: t("Where can I see platform activity and figures?", "Où voir l'activité et les chiffres de la plateforme ?", "أين أرى النشاط وأرقام المنصة؟", "¿Dónde puedo ver la actividad y las cifras de la plataforma?"),
      a: t("Overview shows real totals and recent activity limited to 30 days. Analytics details new accounts and properties over 30 days, the status breakdown and the main cities.", "La Vue d'ensemble affiche les totaux réels et une activité récente limitée à 30 jours. Analytique détaille les nouveaux comptes et biens sur 30 jours, la répartition par statut et les principales villes.", "تعرض النظرة العامة الإجماليات الحقيقية والنشاط الأخير خلال 30 يومًا. تفصّل التحليلات الحسابات والعقارات الجديدة خلال 30 يومًا، والتوزيع حسب الحالة وأهم المدن.", "La vista general muestra los totales reales y la actividad reciente limitada a 30 días. Analítica detalla las cuentas e inmuebles nuevos durante 30 días, el desglose por estado y las principales ciudades.")
    },
    {
      q: t("How do I handle viewing requests?", "Comment traiter les demandes de visite ?", "كيف أتعامل مع طلبات الزيارة؟", "¿Cómo gestiono las solicitudes de visita?"),
      a: t("In Appointments, each pending request can be confirmed or cancelled. An upcoming confirmed appointment can also be cancelled.", "Dans Rendez-vous, chaque demande en attente peut être confirmée ou annulée. Un rendez-vous confirmé à venir peut aussi être annulé.", "في المواعيد، يمكن تأكيد كل طلب قيد الانتظار أو إلغاؤه. كما يمكن إلغاء موعد مؤكد قادم.", "En Citas, cada solicitud pendiente se puede confirmar o cancelar. Una cita confirmada próxima también se puede cancelar.")
    },
    {
      q: t("Is maintenance mode active for visitors?", "Le mode maintenance est-il actif pour les visiteurs ?", "هل وضع الصيانة مفعّل للزوار؟", "¿Está activo el modo mantenimiento para los visitantes?"),
      a: t("The setting is saved in Settings, but no maintenance screen is applied to visitors automatically yet. Do not rely on this option to close the site for now.", "Le réglage est enregistré dans Paramètres, mais aucun écran de maintenance n'est encore appliqué automatiquement aux visiteurs. Ne comptez pas sur cette option pour fermer le site pour le moment.", "يتم حفظ الإعداد في الإعدادات، لكن لا تُطبَّق أي شاشة صيانة تلقائيًا على الزوار بعد. لا تعتمد على هذا الخيار لإغلاق الموقع حاليًا.", "El ajuste se guarda en Ajustes, pero aún no se aplica automáticamente ninguna pantalla de mantenimiento a los visitantes. No uses esta opción para cerrar el sitio por ahora.")
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "Administration", "الإدارة", "Administración")}
        title={t("Help and support", "Aide et support", "المساعدة والدعم", "Ayuda y soporte")}
        description={t("Answers to common questions about the features that are actually available.", "Réponses aux questions courantes sur les fonctions réellement disponibles.", "أجوبة عن الأسئلة الشائعة حول الوظائف المتاحة فعليًا.", "Respuestas a preguntas frecuentes sobre las funciones realmente disponibles.")}
      />

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <section aria-label={t("Frequently asked questions", "Questions fréquentes", "الأسئلة الشائعة", "Preguntas frecuentes")} className="border-t-2 border-fg/80 lg:col-span-2">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group border-b border-line py-4 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-fg">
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
              {t("Need more help?", "Besoin de plus d'aide ?", "تحتاج مزيدًا من المساعدة؟", "¿Necesitas más ayuda?")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {t("Contact the support address set in the site settings.", "Adressez-vous à l'adresse de support configurée dans les paramètres du site.", "تواصل مع عنوان الدعم المُعدّ في إعدادات الموقع.", "Escriba a la dirección de soporte configurada en los ajustes del sitio.")}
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
              {t("Where to find what", "Où trouver quoi", "أين تجد كل شيء", "Dónde encontrar cada cosa")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>
                {t("Listings and moderation", "Annonces et modération", "الإعلانات والإشراف", "Anuncios y moderación")} →{" "}
                <span className="font-medium text-fg">{t("Properties", "Biens", "العقارات", "Inmuebles")}</span>
              </li>
              <li>
                {t("Accounts and roles", "Comptes et rôles", "الحسابات والأدوار", "Cuentas y roles")} →{" "}
                <span className="font-medium text-fg">{t("Users", "Utilisateurs", "المستخدمون", "Usuarios")}</span>
              </li>
              <li>
                {t("Agent accounts", "Comptes agents", "حسابات الوكلاء", "Cuentas de agentes")} →{" "}
                <span className="font-medium text-fg">{t("Agents", "Agents", "الوكلاء", "Agentes")}</span>
              </li>
              <li>
                {t("Site settings", "Configuration du site", "إعدادات الموقع", "Ajustes del sitio")} →{" "}
                <span className="font-medium text-fg">{t("Settings", "Paramètres", "الإعدادات", "Ajustes")}</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
