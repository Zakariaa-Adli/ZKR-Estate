"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/providers/toast-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { propertyStatusLabel, propertyStatusMeta } from "@/lib/labels";
import { formatPrice } from "@/lib/utils";

interface PropertyRow {
  id: string;
  title: string;
  city: string;
  price: number;
  status: string;
  featured: boolean;
  createdAt: string;
  agent: { id: string; name: string; email: string };
}

export default function AdminPropertiesPage() {
  const { locale, t } = useLocale();
  const { showToast } = useToast();
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [pendingDelete, setPendingDelete] = useState<PropertyRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/properties");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setProperties(Array.isArray(data) ? data : []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/properties/${pendingDelete.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Request failed");
      showToast(
        t(`“${pendingDelete.title}” was deleted.`, `« ${pendingDelete.title} » a été supprimé.`, `تم حذف « ${pendingDelete.title} ».`, `«${pendingDelete.title}» se ha eliminado.`),
        "success"
      );
      setPendingDelete(null);
      await load();
    } catch {
      showToast(
        t("Could not delete property. Try again.", "La suppression du bien a échoué. Réessayez.", "تعذّر حذف العقار. حاول مرة أخرى.", "No se pudo eliminar el inmueble. Inténtalo de nuevo."),
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const visible = useMemo(() => {
    let rows = properties;
    if (statusFilter !== "ALL") {
      rows = rows.filter((property) => property.status === statusFilter);
    }
    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter(
        (property) =>
          property.title.toLowerCase().includes(query) ||
          property.city.toLowerCase().includes(query) ||
          property.agent.name.toLowerCase().includes(query)
      );
    }
    const sorted = [...rows];
    switch (sort) {
      case "oldest":
        sorted.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "title_asc":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return sorted;
  }, [properties, search, statusFilter, sort]);

  const columns: Column<PropertyRow>[] = [
    {
      key: "title",
      header: t("Property", "Bien", "العقار", "Inmueble"),
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/properties/${row.id}`}
            className="inline-block py-3 -my-3 font-semibold text-fg underline-offset-4 hover:underline"
          >
            {row.title}
          </Link>
          <p className="mt-0.5 text-xs text-muted">{row.city}</p>
        </div>
      )
    },
    {
      key: "agent",
      header: t("Agent", "Agent", "الوكيل", "Agente"),
      render: (row) => <span className="text-sm text-fg">{row.agent.name}</span>
    },
    {
      key: "price",
      header: t("Price", "Prix", "السعر", "Precio"),
      render: (row) => (
        <span className="tabular whitespace-nowrap font-semibold text-fg">
          <bdi dir="ltr">{formatPrice(row.price, row.status, locale)}</bdi>
        </span>
      )
    },
    {
      key: "status",
      header: t("Status", "Statut", "الحالة", "Estado"),
      render: (row) => {
        const meta = propertyStatusMeta(row.status);
        return <Badge tone={meta.tone}>{t(meta.en, meta.fr, meta.ar, meta.es)}</Badge>;
      }
    },
    {
      key: "actions",
      header: t("Actions", "Actions", "إجراءات", "Acciones"),
      className: "md:text-end",
      render: (row) => (
        <div className="md:flex md:justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPendingDelete(row)}
            aria-label={`${t("Delete", "Supprimer", "حذف", "Eliminar")} : ${row.title}`}
            className="text-danger-text hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t("Delete", "Supprimer", "حذف", "Eliminar")}
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "Administration", "الإدارة", "Administración")}
        title={t("Properties", "Biens", "العقارات", "Inmuebles")}
        description={
          loading
            ? t("Loading…", "Chargement…", "جارٍ التحميل…", "Cargando…")
            : t(
                `${visible.length} propert${visible.length === 1 ? "y" : "ies"} shown of ${properties.length}.`,
                `${visible.length} bien(s) affiché(s) sur ${properties.length}.`,
                `${visible.length} عقار معروض من أصل ${properties.length}.`,
                `${visible.length} inmueble(s) mostrado(s) de ${properties.length}.`
              )
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-xs">
          <Input
            aria-label={t("Search for a property", "Rechercher un bien", "البحث عن عقار", "Buscar un inmueble")}
            placeholder={t("Title, city or agent…", "Titre, ville ou agent…", "العنوان، المدينة أو الوكيل…", "Título, ciudad o agente…")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:flex sm:shrink-0">
          <Select
            aria-label={t("Filter by status", "Filtrer par statut", "تصفية حسب الحالة", "Filtrar por estado")}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={[
              { value: "ALL", label: t("All statuses", "Tous les statuts", "كل الحالات", "Todos los estados") },
              ...(["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"] as const).map((value) => ({
                value,
                label: propertyStatusLabel(value, t)
              }))
            ]}
            className="sm:w-44"
          />
          <Select
            aria-label={t("Sort properties", "Trier les biens", "ترتيب العقارات", "Ordenar inmuebles")}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            options={[
              { value: "newest", label: t("Newest", "Plus récents", "الأحدث", "Más recientes") },
              { value: "oldest", label: t("Oldest", "Plus anciens", "الأقدم", "Más antiguos") },
              { value: "price_desc", label: t("Price: high to low", "Prix décroissant", "السعر تنازليًا", "Precio descendente") },
              { value: "price_asc", label: t("Price: low to high", "Prix croissant", "السعر تصاعديًا", "Precio ascendente") },
              { value: "title_asc", label: t("Title A to Z", "Titre A à Z", "العنوان أ إلى ي", "Título A a Z") }
            ]}
            className="sm:w-48"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Could not load properties.", "Impossible de charger les biens.", "تعذّر تحميل العقارات.", "No se pudieron cargar los inmuebles.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </Button>
          }
        >
          {t("Check your connection and try again.", "Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.", "Comprueba tu conexión e inténtalo de nuevo.")}
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={visible}
          keyExtractor={(row) => row.id}
          caption={t("All properties list", "Liste de tous les biens", "قائمة جميع العقارات", "Lista de todos los inmuebles")}
          emptyMessage={
            properties.length === 0
              ? t("No published properties yet.", "Aucun bien publié pour le moment.", "لا توجد عقارات منشورة حاليًا.", "Aún no hay inmuebles publicados.")
              : t("No property matches your search.", "Aucun bien ne correspond à votre recherche.", "لا يوجد عقار يطابق بحثك.", "Ningún inmueble coincide con tu búsqueda.")
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t("Delete this property?", "Supprimer ce bien ?", "حذف هذا العقار؟", "¿Eliminar este inmueble?")}
        description={
          pendingDelete
            ? t(
                `“${pendingDelete.title}” will be permanently removed from the platform. This action cannot be undone.`,
                `« ${pendingDelete.title} » sera définitivement retiré de la plateforme. Cette action est irréversible.`,
                `سيتم حذف « ${pendingDelete.title} » نهائيًا من المنصة. لا يمكن التراجع عن هذا الإجراء.`,
                `«${pendingDelete.title}» se eliminará definitivamente de la plataforma. Esta acción es irreversible.`
              )
            : ""
        }
        confirmLabel={t("Delete", "Supprimer", "حذف", "Eliminar")}
        cancelLabel={t("Cancel", "Annuler", "إلغاء", "Cancelar")}
        destructive
        loading={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
