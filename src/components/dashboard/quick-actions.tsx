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
      title: t("Browse properties", "Parcourir les biens", "تصفح العقارات", "Explorar inmuebles"),
      description: t("Search for a property in Morocco", "Rechercher un bien au Maroc", "ابحث عن عقار في المغرب", "Buscar un inmueble en Marruecos")
    },
    ...(isAgent
      ? [
          {
            href: "/dashboard/properties",
            icon: Building2,
            title: t("Manage my properties", "Gérer mes biens", "إدارة عقاراتي", "Gestionar mis inmuebles"),
            description: t("Create, edit or remove a listing", "Créer, modifier ou retirer une annonce", "إنشاء أو تعديل أو حذف إعلان", "Crear, editar o retirar un anuncio")
          }
        ]
      : []),
    {
      href: "/dashboard/profile",
      icon: UserRound,
      title: t("Edit my profile", "Modifier mon profil", "تعديل ملفي الشخصي", "Editar mi perfil"),
      description: t("Name, phone and photo", "Nom, téléphone et photo", "الاسم والهاتف والصورة", "Nombre, teléfono y foto")
    }
  ];

  return (
    <section aria-label={t("Quick actions", "Actions rapides", "إجراءات سريعة", "Acciones rápidas")} className="border-t-2 border-fg/80 pt-4">
      <h3 className="font-display text-[1.375rem] font-semibold leading-snug text-fg">
        {t("Quick actions", "Actions rapides", "إجراءات سريعة", "Acciones rápidas")}
      </h3>
      <ul className="mt-2 divide-y divide-line">
        {actions.map((action) => (
          <li key={action.href}>
            <Link
              href={action.href}
              className="group flex min-h-12 items-center gap-3 rounded-sm px-1 py-3 transition-colors duration-fast hover:bg-subtle"
            >
              <action.icon
                className="h-[18px] w-[18px] shrink-0 text-zellige dark:text-zellige-light"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-fg">{action.title}</span>
                <span className="block text-xs leading-5 text-muted">{action.description}</span>
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-muted transition-transform duration-fast group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
