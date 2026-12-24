"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";
import { roleMeta } from "@/lib/labels";
import { formatDateShort } from "@/lib/utils";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  createdAt: string;
  _count: { properties: number };
}

export default function AdminUsersPage() {
  const { locale, t } = useLocale();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    let rows = users;
    if (roleFilter !== "ALL") {
      rows = rows.filter((user) => user.role === roleFilter);
    }
    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
      );
    }
    return rows;
  }, [users, search, roleFilter]);

  const columns: Column<UserRow>[] = [
    {
      key: "name",
      header: t("Utilisateur", "المستخدم"),
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} src={row.avatar} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg">{row.name}</p>
            <p className="truncate text-xs text-muted">{row.email}</p>
          </div>
        </div>
      )
    },
    {
      key: "role",
      header: t("Rôle", "الدور"),
      render: (row) => {
        const meta = roleMeta(row.role);
        return <Badge tone={meta.tone}>{t(meta.fr, meta.ar)}</Badge>;
      }
    },
    {
      key: "properties",
      header: t("Biens", "العقارات"),
      render: (row) => (
        <span className="tabular text-fg">
          <bdi dir="ltr">{row._count.properties}</bdi>
        </span>
      )
    },
    {
      key: "createdAt",
      header: t("Inscrit le", "تاريخ التسجيل"),
      render: (row) => (
        <time dateTime={new Date(row.createdAt).toISOString()} className="text-xs text-muted">
          {formatDateShort(row.createdAt, locale)}
        </time>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "الإدارة")}
        title={t("Utilisateurs", "المستخدمون")}
        description={
          loading
            ? t("Chargement…", "جارٍ التحميل…")
            : t(
                `${visible.length} utilisateur(s) affiché(s) sur ${users.length}.`,
                `${visible.length} مستخدم معروض من أصل ${users.length}.`
              )
        }
      />

      <Alert variant="info">
        {t(
          "La modification des rôles n'est pas disponible dans cette interface. Elle s'effectue directement dans la base de données ; l'utilisateur doit se reconnecter pour actualiser sa session.",
          "تعديل الأدوار غير متاح في هذه الواجهة. يتم مباشرة في قاعدة البيانات؛ ويجب على المستخدم إعادة تسجيل الدخول لتحديث جلسته."
        )}
      </Alert>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-xs">
          <Input
            aria-label={t("Rechercher un utilisateur", "البحث عن مستخدم")}
            placeholder={t("Nom ou adresse e-mail…", "الاسم أو البريد الإلكتروني…")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="w-full sm:w-52">
          <Select
            aria-label={t("Filtrer par rôle", "تصفية حسب الدور")}
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            options={[
              { value: "ALL", label: t("Tous les rôles", "كل الأدوار") },
              { value: "USER", label: t("Utilisateur", "مستخدم") },
              { value: "AGENT", label: t("Agent", "وكيل") },
              { value: "ADMIN", label: t("Administrateur", "مسؤول") }
            ]}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Impossible de charger les utilisateurs.", "تعذّر تحميل المستخدمين.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t("Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.")}
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={visible}
          keyExtractor={(row) => row.id}
          caption={t("Liste des utilisateurs inscrits", "قائمة المستخدمين المسجلين")}
          emptyMessage={
            users.length === 0
              ? t("Aucun utilisateur inscrit pour le moment.", "لا يوجد مستخدمون مسجلون حاليًا.")
              : t(
                  "Aucun utilisateur ne correspond à votre recherche.",
                  "لا يوجد مستخدم يطابق بحثك."
                )
          }
        />
      )}
    </div>
  );
}
