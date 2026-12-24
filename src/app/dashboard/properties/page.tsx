"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/ui/empty";
import { Alert } from "@/components/ui/alert";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/providers/toast-provider";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MOROCCAN_CITIES,
  PROPERTY_TYPES_STORED,
  propertyStatusLabel,
  propertyStatusMeta,
  propertyTypeLabel
} from "@/lib/labels";
import { formatPrice } from "@/lib/utils";
import { propertySchema, type PropertyInput } from "@/lib/validations";
import type { SessionUser } from "@/types";

interface PropertyRow {
  id: string;
  title: string;
  description: string;
  city: string;
  type: string;
  price: number;
  status: PropertyInput["status"];
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  createdAt: string;
}

const emptyValues: PropertyInput = {
  title: "",
  description: "",
  price: 0,
  city: "",
  type: "Apartment",
  bedrooms: 2,
  bathrooms: 1,
  area: 80,
  images: "",
  status: "FOR_SALE"
};

export default function MyPropertiesPage() {
  const { locale, t } = useLocale();
  const { showToast } = useToast();
  const cityListId = useId();
  const [me, setMe] = useState<SessionUser | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PropertyRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PropertyRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: emptyValues
  });

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const sessionRes = await fetch("/api/auth/session");
      const session = sessionRes.ok ? await sessionRes.json().catch(() => null) : null;
      const sessionUser = session?.user as SessionUser | undefined;
      if (!sessionUser?.id) throw new Error("No session");
      setMe(sessionUser);
      if (sessionUser.role !== "AGENT" && sessionUser.role !== "ADMIN") {
        setForbidden(true);
        setProperties([]);
        return;
      }
      setForbidden(false);
      const res = await fetch(
        `/api/properties?agentId=${encodeURIComponent(sessionUser.id)}`
      );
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

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    reset(emptyValues);
    setModalOpen(true);
  };

  const openEdit = (property: PropertyRow) => {
    setEditing(property);
    setFormError(null);
    reset({
      title: property.title,
      description: property.description,
      price: property.price,
      city: property.city,
      type: property.type,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      area: property.area,
      images: property.images.join(", "),
      status: property.status
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: PropertyInput) => {
    if (submitting) return;
    setSubmitting(true);
    setFormError(null);
    const payload = {
      ...data,
      images: data.images
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .join(",")
    };
    try {
      const res = await fetch(
        editing ? `/api/properties/${editing.id}` : "/api/properties",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      if (!res.ok) {
        setFormError(
          res.status === 401 || res.status === 403
            ? t(
                "Votre session ne permet pas cette action. Reconnectez-vous avec un compte agent.",
                "جلستك لا تسمح بهذا الإجراء. أعد تسجيل الدخول بحساب وكيل."
              )
            : res.status === 400
              ? t(
                  "Certaines informations sont invalides. Vérifiez les champs du formulaire.",
                  "بعض المعلومات غير صالحة. تحقق من حقول النموذج."
                )
              : t(
                  "L'enregistrement du bien a échoué. Réessayez.",
                  "تعذّر حفظ العقار. حاول مرة أخرى."
                )
        );
        return;
      }
      setModalOpen(false);
      showToast(
        editing
          ? t("Bien mis à jour.", "تم تحديث العقار.")
          : t("Bien créé.", "تم إنشاء العقار."),
        "success"
      );
      await load();
    } catch {
      setFormError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/properties/${pendingDelete.id}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        showToast(
          t(
            "La suppression du bien a échoué. Réessayez.",
            "تعذّر حذف العقار. حاول مرة أخرى."
          ),
          "error"
        );
        return;
      }
      showToast(t("Bien supprimé.", "تم حذف العقار."), "success");
      setPendingDelete(null);
      await load();
    } catch {
      showToast(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        ),
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const visible = useMemo(() => {
    let rows = properties;
    if (statusFilter !== "ALL") {
      rows = rows.filter((p) => p.status === statusFilter);
    }
    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query) ||
          p.type.toLowerCase().includes(query)
      );
    }
    return rows;
  }, [properties, search, statusFilter]);

  const columns: Column<PropertyRow>[] = [
    {
      key: "title",
      header: t("Bien", "العقار"),
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/properties/${row.id}`}
            className="font-semibold text-fg underline-offset-4 hover:underline"
          >
            {row.title}
          </Link>
          <p className="mt-0.5 text-xs text-muted">
            {row.city} · {propertyTypeLabel(row.type, t)}
          </p>
        </div>
      )
    },
    {
      key: "price",
      header: t("Prix", "السعر"),
      render: (row) => (
        <span className="tabular whitespace-nowrap font-semibold text-fg">
          <bdi dir="ltr">{formatPrice(row.price, row.status, locale)}</bdi>
        </span>
      )
    },
    {
      key: "status",
      header: t("Statut", "الحالة"),
      render: (row) => {
        const meta = propertyStatusMeta(row.status);
        return <Badge tone={meta.tone}>{t(meta.fr, meta.ar)}</Badge>;
      }
    },
    {
      key: "specs",
      header: t("Caractéristiques", "المواصفات"),
      hideOnMobile: true,
      render: (row) => (
        <span className="tabular whitespace-nowrap text-xs text-muted">
          <bdi dir="ltr">
            {row.bedrooms} ch · {row.bathrooms} sdb · {row.area} m²
          </bdi>
        </span>
      )
    },
    {
      key: "actions",
      header: t("Actions", "إجراءات"),
      className: "md:text-end",
      render: (row) => (
        <div className="flex flex-wrap gap-2 md:justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openEdit(row)}
            aria-label={`${t("Modifier", "تعديل")} : ${row.title}`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            {t("Modifier", "تعديل")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPendingDelete(row)}
            aria-label={`${t("Supprimer", "حذف")} : ${row.title}`}
            className="text-danger-text hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t("Supprimer", "حذف")}
          </Button>
        </div>
      )
    }
  ];

  const errorMap = {
    title: t("Le titre doit contenir au moins 5 caractères.", "يجب أن يحتوي العنوان على 5 أحرف على الأقل."),
    description: t("La description doit contenir au moins 20 caractères.", "يجب أن يحتوي الوصف على 20 حرفًا على الأقل."),
    price: t("Le prix doit être un nombre positif.", "يجب أن يكون السعر رقمًا موجبًا."),
    city: t("Indiquez une ville (2 caractères minimum).", "أدخل مدينة (حرفان على الأقل)."),
    type: t("Choisissez un type de bien.", "اختر نوع العقار."),
    bedrooms: t("Nombre de chambres invalide.", "عدد الغرف غير صالح."),
    bathrooms: t("Nombre de salles de bain invalide.", "عدد الحمامات غير صالح."),
    area: t("La surface doit être un nombre entier positif ou nul.", "يجب أن تكون المساحة عددًا صحيحًا موجبًا أو صفرًا."),
    images: t(
      "Ajoutez au moins une image valide : chemin local (/…) ou URL https://images.unsplash.com, séparés par des virgules.",
      "أضف صورة واحدة صالحة على الأقل: مسار محلي (/…) أو رابط https://images.unsplash.com، مفصولة بفواصل."
    )
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Espace agent", "مساحة الوكيل")}
        title={t("Mes biens", "عقاراتي")}
        description={t(
          "Créez, modifiez et suivez vos annonces immobilières.",
          "أنشئ إعلاناتك العقارية وعدّلها وتابعها."
        )}
        action={
          !forbidden && !loading ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("Ajouter un bien", "إضافة عقار")}
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Impossible de charger vos biens.", "تعذّر تحميل عقاراتك.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t("Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.")}
        </Alert>
      ) : forbidden ? (
        <Empty
          icon={<Building2 className="h-6 w-6" />}
          title={t("Espace réservé aux agents", "مساحة مخصصة للوكلاء")}
          description={t(
            "La publication d'annonces est réservée aux comptes agents. Un administrateur peut attribuer ce rôle.",
            "نشر الإعلانات مخصص لحسابات الوكلاء. يمكن للمسؤول منح هذا الدور."
          )}
          action={
            <ButtonLink href="/properties" variant="secondary">
              {t("Parcourir les biens", "تصفح العقارات")}
            </ButtonLink>
          }
        />
      ) : properties.length === 0 ? (
        <Empty
          icon={<Building2 className="h-6 w-6" />}
          title={t("Aucun bien pour le moment", "لا توجد عقارات حاليًا")}
          description={t(
            "Ajoutez votre premier bien pour commencer à recevoir des demandes de visite.",
            "أضف عقارك الأول لبدء استقبال طلبات الزيارة."
          )}
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("Ajouter un bien", "إضافة عقار")}
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <Input
                aria-label={t("Rechercher dans mes biens", "البحث في عقاراتي")}
                placeholder={t("Titre, ville ou type…", "العنوان، المدينة أو النوع…")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="w-full sm:w-52">
              <Select
                aria-label={t("Filtrer par statut", "تصفية حسب الحالة")}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                options={[
                  { value: "ALL", label: t("Tous les statuts", "كل الحالات") },
                  ...(["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"] as const).map((value) => ({
                    value,
                    label: propertyStatusLabel(value, t)
                  }))
                ]}
              />
            </div>
            <p className="tabular text-sm text-muted sm:ms-auto" role="status" aria-live="polite">
              <bdi dir="ltr">{visible.length}</bdi>{" "}
              {visible.length === 1 ? t("bien affiché", "عقار معروض") : t("biens affichés", "عقارات معروضة")}
            </p>
          </div>

          <DataTable
            columns={columns}
            data={visible}
            keyExtractor={(row) => row.id}
            caption={t("Liste de mes biens", "قائمة عقاراتي")}
            emptyMessage={t(
              "Aucun bien ne correspond à votre recherche.",
              "لا يوجد عقار يطابق بحثك."
            )}
          />
        </>
      )}

      <datalist id={cityListId}>
        {MOROCCAN_CITIES.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!submitting) setModalOpen(false);
        }}
        title={editing ? t("Modifier le bien", "تعديل العقار") : t("Ajouter un bien", "إضافة عقار")}
        description={
          editing
            ? t("Mettez à jour les informations de l'annonce.", "حدّث معلومات الإعلان.")
            : t(
                "Les champs marqués d'un astérisque sont obligatoires.",
                "الحقول المعلّمة بنجمة إلزامية."
              )
        }
        size="lg"
        initialFocusSelector="input[name='title']"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label={t("Titre de l'annonce", "عنوان الإعلان")}
            placeholder={t("Appartement lumineux à Gauthier", "شقة مشرقة في غوتييه")}
            error={errors.title ? errorMap.title : undefined}
            required
            {...register("title")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("Ville", "المدينة")}
              list={cityListId}
              placeholder="Casablanca"
              autoComplete="off"
              error={errors.city ? errorMap.city : undefined}
              required
              {...register("city")}
            />
            <Select
              label={t("Type de bien", "نوع العقار")}
              options={PROPERTY_TYPES_STORED.map((value) => ({
                value,
                label: propertyTypeLabel(value, t)
              }))}
              error={errors.type ? errorMap.type : undefined}
              required
              {...register("type")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t("Statut", "الحالة")}
              options={(["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"] as const).map((value) => ({
                value,
                label: propertyStatusLabel(value, t)
              }))}
              error={errors.status ? t("Statut invalide.", "حالة غير صالحة.") : undefined}
              required
              {...register("status")}
            />
            <Input
              label={t("Prix (MAD)", "السعر (MAD)")}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={1}
              step={1000}
              error={errors.price ? errorMap.price : undefined}
              required
              {...register("price", { valueAsNumber: true })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <Input
              label={t("Chambres", "الغرف")}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={0}
              step={1}
              error={errors.bedrooms ? errorMap.bedrooms : undefined}
              required
              {...register("bedrooms", { valueAsNumber: true })}
            />
            <Input
              label={t("Salles de bain", "الحمامات")}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={0}
              step={1}
              error={errors.bathrooms ? errorMap.bathrooms : undefined}
              required
              {...register("bathrooms", { valueAsNumber: true })}
            />
            <Input
              label={t("Surface (m²)", "المساحة (م²)")}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={0}
              step={1}
              error={errors.area ? errorMap.area : undefined}
              required
              {...register("area", { valueAsNumber: true })}
            />
          </div>
          <Textarea
            label={t("Description", "الوصف")}
            rows={4}
            placeholder={t(
              "Décrivez le bien, son emplacement et ses atouts…",
              "صف العقار وموقعه ومزاياه…"
            )}
            error={errors.description ? errorMap.description : undefined}
            required
            {...register("description")}
          />
          <Textarea
            label={t("Images (URL séparées par des virgules)", "الصور (روابط مفصولة بفواصل)")}
            rows={2}
            placeholder="/properties/property1.jpg, https://images.unsplash.com/…"
            helper={t(
              "Chemins locaux (/…) ou URLs https://images.unsplash.com. La première image sert de couverture.",
              "مسارات محلية (/…) أو روابط https://images.unsplash.com. الصورة الأولى هي الغلاف."
            )}
            error={errors.images ? errorMap.images : undefined}
            required
            {...register("images")}
          />

          {formError ? <Alert variant="error">{formError}</Alert> : null}

          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              {t("Annuler", "إلغاء")}
            </Button>
            <Button type="submit" loading={submitting} className="sm:min-w-40">
              {editing
                ? t("Enregistrer les modifications", "حفظ التعديلات")
                : t("Créer le bien", "إنشاء العقار")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t("Supprimer ce bien ?", "حذف هذا العقار؟")}
        description={
          pendingDelete
            ? t(
                `« ${pendingDelete.title} » sera définitivement retiré de la plateforme, avec ses favoris et rendez-vous associés.`,
                `سيتم حذف « ${pendingDelete.title} » نهائيًا من المنصة، مع مفضلته ومواعيده المرتبطة.`
              )
            : ""
        }
        confirmLabel={t("Supprimer", "حذف")}
        cancelLabel={t("Annuler", "إلغاء")}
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
