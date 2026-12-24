"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/providers/locale-provider";
import { roleMeta } from "@/lib/labels";
import type { SessionUser } from "@/types";

export function AccountCard({ user }: { user: SessionUser }) {
  const { t } = useLocale();
  const role = roleMeta(user.role);

  return (
    <section aria-label={t("My account", "Mon compte", "حسابي", "Mi cuenta")} className="border-t-2 border-fg/80 pt-4">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} src={user.avatar} size={48} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
      </div>

      <dl className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
        <dt className="text-muted">{t("Role", "Rôle", "الدور", "Rol")}</dt>
        <dd>
          <Badge tone={role.tone}>{t(role.en, role.fr, role.ar, role.es)}</Badge>
        </dd>
      </dl>

      <Link
        href="/dashboard/profile"
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg transition-colors duration-fast hover:bg-subtle"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
        {t("Edit my profile", "Modifier mon profil", "تعديل ملفي الشخصي", "Editar mi perfil")}
      </Link>
    </section>
  );
}
