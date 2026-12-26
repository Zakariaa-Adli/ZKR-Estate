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
            ? t("Your session does not allow this action. Sign in again with an agent account.", "Votre session ne permet pas cette action. Reconnectez-vous avec un compte agent.", "جلستك لا تسمح بهذا الإجراء. أعد تسجيل الدخول بحساب وكيل.", "Tu sesión no permite esta acción. Vuelve a iniciar sesión con una cuenta de agente.")
            : res.status === 400
              ? t("Some information is invalid. Check the form fields.", "Certaines informations sont invalides. Vérifiez les champs du formulaire.", "بعض المعلومات غير صالحة. تحقق من حقول النموذج.", "Algunos datos no son válidos. Revisa los campos del formulario.")
              : t("Could not save property. Try again.", "L'enregistrement du bien a échoué. Réessayez.", "تعذّر حفظ العقار. حاول مرة أخرى.", "No se pudo guardar el inmueble. Inténtalo de nuevo.")
        );
        return;
      }
      setModalOpen(false);
      showToast(
        editing
          ? t("Property updated.", "Bien mis à jour.", "تم تحديث العقار.", "Inmueble actualizado.")
          : t("Property created.", "Bien créé.", "تم إنشاء العقار.", "Inmueble creado."),
        "success"
      );
      await load();
    } catch {
      setFormError(
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo.")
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
          t("Could not delete property. Try again.", "La suppression du bien a échoué. Réessayez.", "تعذّر حذف العقار. حاول مرة أخرى.", "No se pudo eliminar el inmueble. Inténtalo de nuevo."),
          "error"
        );
        return;
      }
      showToast(t("Property deleted.", "Bien supprimé.", "تم حذف العقار.", "Inmueble eliminado."), "success");
      setPendingDelete(null);
      await load();
    } catch {
      showToast(
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo."),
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
      header: t("Property", "Bien", "العقار", "Inmueble"),
      render: (row) => (
        <div className="min-w-0">
          <Link
            href={`/properties/${row.id}`}
            className="inline-block py-3 -my-3 font-semibold text-fg underline-offset-4 hover:underline"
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
      key: "specs",
      header: t("Features", "Caractéristiques", "المواصفات", "Características"),
      hideOnMobile: true,
      render: (row) => (
        <span className="tabular whitespace-nowrap text-xs text-muted">
          <bdi dir="ltr">
            {row.bedrooms} {t("bd", "ch", "غرف", "dorm.")} · {row.bathrooms}{" "}
            {t("ba", "sdb", "حمام", "baño")} · {row.area} m²
          </bdi>
        </span>
      )
    },
    {
      key: "actions",
      header: t("Actions", "Actions", "إجراءات", "Acciones"),
      className: "md:text-end",
      render: (row) => (
        <div className="flex flex-wrap gap-2 md:justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openEdit(row)}
            aria-label={`${t("Edit", "Modifier", "تعديل", "Editar")} : ${row.title}`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            {t("Edit", "Modifier", "تعديل", "Editar")}
          </Button>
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

  const errorMap = {
    title: t("Title must be at least 5 characters.", "Le titre doit contenir au moins 5 caractères.", "يجب أن يحتوي العنوان على 5 أحرف على الأقل.", "El título debe tener al menos 5 caracteres."),
    description: t("Description must be at least 20 characters.", "La description doit contenir au moins 20 caractères.", "يجب أن يحتوي الوصف على 20 حرفًا على الأقل.", "La descripción debe tener al menos 20 caracteres."),
    price: t("Price must be a positive number.", "Le prix doit être un nombre positif.", "يجب أن يكون السعر رقمًا موجبًا.", "El precio debe ser un número positivo."),
    city: t("Enter a city (at least 2 characters).", "Indiquez une ville (2 caractères minimum).", "أدخل مدينة (حرفان على الأقل).", "Introduce una ciudad (mínimo 2 caracteres)."),
    type: t("Choose a property type.", "Choisissez un type de bien.", "اختر نوع العقار.", "Elige un tipo de inmueble."),
    bedrooms: t("Invalid number of bedrooms.", "Nombre de chambres invalide.", "عدد الغرف غير صالح.", "Número de dormitorios no válido."),
    bathrooms: t("Invalid number of bathrooms.", "Nombre de salles de bain invalide.", "عدد الحمامات غير صالح.", "Número de baños no válido."),
    area: t("Surface area must be a positive integer or zero.", "La surface doit être un nombre entier positif ou nul.", "يجب أن تكون المساحة عددًا صحيحًا موجبًا أو صفرًا.", "La superficie debe ser un número entero positivo o cero."),
    images: t("Add at least one valid image: a local path (/…) or an https://images.unsplash.com URL, separated by commas.", "Ajoutez au moins une image valide : chemin local (/…) ou URL https://images.unsplash.com, séparés par des virgules.", "أضف صورة واحدة صالحة على الأقل: مسار محلي (/…) أو رابط https://images.unsplash.com، مفصولة بفواصل.", "Añade al menos una imagen válida: ruta local (/…) o URL https://images.unsplash.com, separadas por comas.")
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Agent area", "Espace agent", "مساحة الوكيل", "Área de agente")}
        title={t("My properties", "Mes biens", "عقاراتي", "Mis inmuebles")}
        description={t("Create, edit and track your property listings.", "Créez, modifiez et suivez vos annonces immobilières.", "أنشئ إعلاناتك العقارية وعدّلها وتابعها.", "Crea, edita y sigue tus anuncios inmobiliarios.")}
        action={
          !forbidden && !loading ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("Add a property", "Ajouter un bien", "إضافة عقار", "Añadir un inmueble")}
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Could not load your properties.", "Impossible de charger vos biens.", "تعذّر تحميل عقاراتك.", "No se pudieron cargar tus inmuebles.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </Button>
          }
        >
          {t("Check your connection and try again.", "Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.", "Comprueba tu conexión e inténtalo de nuevo.")}
        </Alert>
      ) : forbidden ? (
        <Empty
          icon={<Building2 className="h-6 w-6" />}
          title={t("Agents only", "Espace réservé aux agents", "مساحة مخصصة للوكلاء", "Área reservada a agentes")}
          description={t("Listing publication is reserved for agent accounts. An administrator can assign this role.", "La publication d'annonces est réservée aux comptes agents. Un administrateur peut attribuer ce rôle.", "نشر الإعلانات مخصص لحسابات الوكلاء. يمكن للمسؤول منح هذا الدور.", "La publicación de anuncios está reservada a cuentas de agente. Un administrador puede asignar este rol.")}
          action={
            <ButtonLink href="/properties" variant="secondary">
              {t("Browse properties", "Parcourir les biens", "تصفح العقارات", "Explorar inmuebles")}
            </ButtonLink>
          }
        />
      ) : properties.length === 0 ? (
        <Empty
          icon={<Building2 className="h-6 w-6" />}
          title={t("No properties yet", "Aucun bien pour le moment", "لا توجد عقارات حاليًا", "Aún no hay inmuebles")}
          description={t("Add your first property to start receiving viewing requests.", "Ajoutez votre premier bien pour commencer à recevoir des demandes de visite.", "أضف عقارك الأول لبدء استقبال طلبات الزيارة.", "Añade tu primer inmueble para empezar a recibir solicitudes de visita.")}
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("Add a property", "Ajouter un bien", "إضافة عقار", "Añadir un inmueble")}
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <Input
                aria-label={t("Search my properties", "Rechercher dans mes biens", "البحث في عقاراتي", "Buscar en mis inmuebles")}
                placeholder={t("Title, city or type…", "Titre, ville ou type…", "العنوان، المدينة أو النوع…", "Título, ciudad o tipo…")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="w-full sm:w-52">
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
              />
            </div>
            <p className="tabular text-sm text-muted sm:ms-auto" role="status" aria-live="polite">
              <bdi dir="ltr">{visible.length}</bdi>{" "}
              {visible.length === 1 ? t("property shown", "bien affiché", "عقار معروض", "inmueble mostrado") : t("properties shown", "biens affichés", "عقارات معروضة", "inmuebles mostrados")}
            </p>
          </div>

          <DataTable
            columns={columns}
            data={visible}
            keyExtractor={(row) => row.id}
            caption={t("My property list", "Liste de mes biens", "قائمة عقاراتي", "Lista de mis inmuebles")}
            emptyMessage={t("No property matches your search.", "Aucun bien ne correspond à votre recherche.", "لا يوجد عقار يطابق بحثك.", "Ningún inmueble coincide con tu búsqueda.")}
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
        title={editing ? t("Edit property", "Modifier le bien", "تعديل العقار", "Editar inmueble") : t("Add a property", "Ajouter un bien", "إضافة عقار", "Añadir un inmueble")}
        description={
          editing
            ? t("Update the listing information.", "Mettez à jour les informations de l'annonce.", "حدّث معلومات الإعلان.", "Actualiza la información del anuncio.")
            : t("Fields marked with an asterisk are required.", "Les champs marqués d'un astérisque sont obligatoires.", "الحقول المعلّمة بنجمة إلزامية.", "Los campos marcados con asterisco son obligatorios.")
        }
        size="lg"
        initialFocusSelector="input[name='title']"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label={t("Listing title", "Titre de l'annonce", "عنوان الإعلان", "Título del anuncio")}
            placeholder={t("Bright apartment in Gauthier", "Appartement lumineux à Gauthier", "شقة مشرقة في غوتييه", "Apartamento luminoso en Gauthier")}
            error={errors.title ? errorMap.title : undefined}
            required
            {...register("title")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("City", "Ville", "المدينة", "Ciudad")}
              list={cityListId}
              placeholder="Casablanca"
              autoComplete="off"
              error={errors.city ? errorMap.city : undefined}
              required
              {...register("city")}
            />
            <Select
              label={t("Property type", "Type de bien", "نوع العقار", "Tipo de inmueble")}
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
              label={t("Status", "Statut", "الحالة", "Estado")}
              options={(["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"] as const).map((value) => ({
                value,
                label: propertyStatusLabel(value, t)
              }))}
              error={errors.status ? t("Invalid status.", "Statut invalide.", "حالة غير صالحة.", "Estado no válido.") : undefined}
              required
              {...register("status")}
            />
            <Input
              label={t("Price (MAD)", "Prix (MAD)", "السعر (MAD)", "Precio (MAD)")}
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <Input
              label={t("Bedrooms", "Chambres", "الغرف", "Dormitorios")}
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
              label={t("Bathrooms", "Salles de bain", "الحمامات", "Baños")}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={0}
              step={1}
              error={errors.bathrooms ? errorMap.bathrooms : undefined}
              required
              {...register("bathrooms", { valueAsNumber: true })}
            />
            <div className="col-span-2 sm:col-span-1">
              <Input
                label={t("Surface area (m²)", "Surface (m²)", "المساحة (م²)", "Superficie (m²)")}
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
          </div>
          <Textarea
            label={t("Description", "Description", "الوصف", "Descripción")}
            rows={4}
            placeholder={t("Describe the property, its location and its highlights…", "Décrivez le bien, son emplacement et ses atouts…", "صف العقار وموقعه ومزاياه…", "Describe el inmueble, su ubicación y sus ventajas…")}
            error={errors.description ? errorMap.description : undefined}
            required
            {...register("description")}
          />
          <Textarea
            label={t("Images (comma-separated URLs)", "Images (URL séparées par des virgules)", "الصور (روابط مفصولة بفواصل)", "Imágenes (URL separadas por comas)")}
            rows={2}
            placeholder="/properties/property1.jpg, https://images.unsplash.com/…"
            helper={t("Local paths (/…) or https://images.unsplash.com URLs. The first image is the cover.", "Chemins locaux (/…) ou URLs https://images.unsplash.com. La première image sert de couverture.", "مسارات محلية (/…) أو روابط https://images.unsplash.com. الصورة الأولى هي الغلاف.", "Rutas locales (/…) o URLs https://images.unsplash.com. La primera imagen es la portada.")}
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
              {t("Cancel", "Annuler", "إلغاء", "Cancelar")}
            </Button>
            <Button type="submit" loading={submitting} className="sm:min-w-40">
              {editing
                ? t("Save changes", "Enregistrer les modifications", "حفظ التعديلات", "Guardar cambios")
                : t("Create property", "Créer le bien", "إنشاء العقار", "Crear inmueble")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t("Delete this property?", "Supprimer ce bien ?", "حذف هذا العقار؟", "¿Eliminar este inmueble?")}
        description={
          pendingDelete
            ? t(
                `“${pendingDelete.title}” will be permanently removed from the platform, along with its favorites and linked appointments.`,
                `« ${pendingDelete.title} » sera définitivement retiré de la plateforme, avec ses favoris et rendez-vous associés.`,
                `سيتم حذف « ${pendingDelete.title} » نهائيًا من المنصة، مع مفضلته ومواعيده المرتبطة.`,
                `«${pendingDelete.title}» se eliminará definitivamente de la plataforma, junto con sus favoritos y citas asociadas.`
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
