"use client";

import Link from "next/link";
import { ArrowRight, Building2, Search, UserRound } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";

export function QuickActions({ isAgent }: { isAgent: boolean }) {
  const { t } = useLocale();

  const actions = [
    {
      href: "/properties",
      icon: Search,
      title: t("Parcourir les biens", "تصفح العقارات"),
      description: t("Rechercher un bien au Maroc", "ابحث عن عقار في المغرب")
    },
    ...(isAgent
      ? [
          {
            href: "/dashboard/properties",
            icon: Building2,
            title: t("Gérer mes biens", "إدارة عقاراتي"),
            description: t("Créer, modifier ou retirer une annonce", "إنشاء أو تعديل أو حذف إعلان")
          }
        ]
      : []),
    {
      href: "/dashboard/profile",
      icon: UserRound,
      title: t("Modifier mon profil", "تعديل ملفي الشخصي"),
      description: t("Nom, téléphone et photo", "الاسم والهاتف والصورة")
    }
  ];

  return (
    <section aria-label={t("Actions rapides", "إجراءات سريعة")} className="surface-panel p-5">
      <h3 className="text-base font-semibold leading-6 text-fg">
        {t("Actions rapides", "إجراءات سريعة")}
      </h3>
      <ul className="mt-3 space-y-1">
        {actions.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="flex min-h-12 items-center gap-3 rounded-sm px-1 py-2 transition-colors duration-fast hover:bg-subtle"
            >
              <span
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-subtle text-zellige-dark"
                aria-hidden="true"
              >
                <action.icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-fg">{action.title}</span>
                <span className="block text-xs text-muted">{action.description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
