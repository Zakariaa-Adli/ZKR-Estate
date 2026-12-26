"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MOROCCAN_CITIES,
  PROPERTY_TYPES_STORED,
  propertyTypeLabel
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Translator } from "@/lib/i18n";

export interface FilterValues {
  city: string;
  status: string;
  type: string;
  bedrooms: string;
  bathrooms: string;
  minPrice: string;
  maxPrice: string;
  q: string;
}

interface FilterFieldsProps {
  values: FilterValues;
  onChange: (next: FilterValues) => void;
  rangeError: string | null;
  t: Translator;
}

function FilterFields({ values, onChange, rangeError, t }: FilterFieldsProps) {
  const listId = useId();
  const set = <K extends keyof FilterValues>(key: K, value: FilterValues[K]) =>
    onChange({ ...values, [key]: value });

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1.5 text-[13px] font-semibold leading-[18px] text-fg">
          {t("Transaction", "Transaction", "نوع المعاملة", "Tipo de operación")}
        </p>
        <div
          role="group"
          aria-label={t("Transaction", "Transaction", "نوع المعاملة", "Tipo de operación")}
          className="grid grid-cols-3 rounded-sm border border-line bg-subtle p-0.5"
        >
          {(
            [
              { value: "", label: t("All", "Tous", "الكل", "Todos") },
              { value: "FOR_SALE", label: t("Buy", "Acheter", "شراء", "Comprar") },
              { value: "FOR_RENT", label: t("Rent", "Louer", "كراء", "Alquilar") }
            ] as const
          ).map((option) => {
            const selected = values.status === option.value;
            return (
              <button
                key={option.value || "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => set("status", option.value)}
                className={cn(
                  "min-h-11 rounded-xs px-2 text-[13px] font-semibold transition-colors duration-fast",
                  selected
                    ? "bg-surface text-fg shadow-xs"
                    : "text-muted hover:text-fg"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <Input
        label={t("City", "Ville", "المدينة", "Ciudad")}
        placeholder={t("Casablanca, Rabat…", "Casablanca, Rabat…", "الدار البيضاء، الرباط…", "Casablanca, Rabat…")}
        list={listId}
        value={values.city}
        onChange={(event) => set("city", event.target.value)}
        autoComplete="off"
      />
      <datalist id={listId}>
        {MOROCCAN_CITIES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <Select
        label={t("Property type", "Type de bien", "نوع العقار", "Tipo de inmueble")}
        value={values.type}
        onChange={(event) => set("type", event.target.value)}
        options={[
          { value: "", label: t("All types", "Tous les types", "كل الأنواع", "Todos los tipos") },
          ...PROPERTY_TYPES_STORED.map((value) => ({
            value,
            label: propertyTypeLabel(value, t)
          }))
        ]}
      />

      <div className="grid grid-cols-1 gap-3 xs:grid-cols-2">
        <Input
          label={t("Min budget (MAD)", "Budget min (MAD)", "الميزانية الدنيا (MAD)", "Presupuesto mín. (MAD)")}
          type="number"
          dir="ltr"
          inputMode="numeric"
          min={0}
          step={10000}
          placeholder="0"
          value={values.minPrice}
          onChange={(event) => set("minPrice", event.target.value)}
        />
        <Input
          label={t("Max budget (MAD)", "Budget max (MAD)", "الميزانية القصوى (MAD)", "Presupuesto máx. (MAD)")}
          type="number"
          dir="ltr"
          inputMode="numeric"
          min={0}
          step={10000}
          placeholder="5 000 000"
          value={values.maxPrice}
          onChange={(event) => set("maxPrice", event.target.value)}
        />
      </div>
      {rangeError ? (
        <p role="alert" className="text-xs font-medium leading-5 text-danger-text">
          {rangeError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 xs:grid-cols-2">
        <Select
          label={t("Bedrooms", "Chambres", "الغرف", "Dormitorios")}
          value={values.bedrooms}
          onChange={(event) => set("bedrooms", event.target.value)}
          options={[
            { value: "", label: t("Any", "Indifférent", "الكل", "Indiferente") },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
            { value: "4", label: "4+" },
            { value: "5", label: "5+" }
          ]}
        />
        <Select
          label={t("Bathrooms", "Salles de bain", "الحمامات", "Baños")}
          value={values.bathrooms}
          onChange={(event) => set("bathrooms", event.target.value)}
          options={[
            { value: "", label: t("Any", "Indifférent", "الكل", "Indiferente") },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
            { value: "4", label: "4+" }
          ]}
        />
      </div>

      {values.q ? <input type="hidden" name="q" value={values.q} /> : null}
    </div>
  );
}

interface PropertyFiltersProps {
  initial: FilterValues;
}

export function PropertyFilters({ initial }: PropertyFiltersProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [values, setValues] = useState<FilterValues>(initial);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const sheetFormId = useId();

  const activeCount = [
    values.city.trim(),
    values.status,
    values.type,
    values.bedrooms,
    values.bathrooms,
    values.minPrice || values.maxPrice ? "price" : "",
    values.q
  ].filter(Boolean).length;

  const validate = () => {
    const min = values.minPrice ? Number(values.minPrice) : null;
    const max = values.maxPrice ? Number(values.maxPrice) : null;
    if (
      (min !== null && (Number.isNaN(min) || min < 0)) ||
      (max !== null && (Number.isNaN(max) || max < 0))
    ) {
      setRangeError(t("Budget must be a positive number.", "Le budget doit être un nombre positif.", "يجب أن تكون الميزانية رقمًا موجبًا.", "El presupuesto debe ser un número positivo."));
      return false;
    }
    if (min !== null && max !== null && min > max) {
      setRangeError(
        t("Minimum budget cannot exceed maximum budget.", "Le budget minimum ne peut pas dépasser le budget maximum.", "لا يمكن أن تتجاوز الميزانية الدنيا الميزانية القصوى.", "El presupuesto mínimo no puede superar el máximo.")
      );
      return false;
    }
    setRangeError(null);
    return true;
  };

  const navigate = (next: FilterValues) => {
    const params = new URLSearchParams();
    if (next.city.trim()) params.set("city", next.city.trim());
    if (next.status) params.set("status", next.status);
    if (next.type) params.set("type", next.type);
    if (next.bedrooms) params.set("bedrooms", next.bedrooms);
    if (next.bathrooms) params.set("bathrooms", next.bathrooms);
    if (next.minPrice) params.set("minPrice", next.minPrice);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    if (next.q) params.set("q", next.q);
    const query = params.toString();
    router.push(query ? `/properties?${query}` : "/properties");
  };

  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSheetOpen(false);
    navigate(values);
  };

  const reset = () => {
    setRangeError(null);
    setValues({
      city: "",
      status: "",
      type: "",
      bedrooms: "",
      bathrooms: "",
      minPrice: "",
      maxPrice: "",
      q: ""
    });
    setSheetOpen(false);
    router.push("/properties");
  };

  return (
    <>
      <aside aria-label={t("Filters", "Filtres", "عوامل التصفية", "Filtros")} className="hidden lg:block">
        <div className="sticky top-24 border-t-2 border-fg/80 pt-4">
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-[1.375rem] font-semibold leading-snug text-fg">
              {t("Filters", "Filtres", "عوامل التصفية", "Filtros")}
            </h2>
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-xs font-semibold text-zellige hover:bg-subtle dark:text-zellige-light"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t("Reset", "Réinitialiser", "إعادة تعيين", "Restablecer")}
              </button>
            ) : null}
          </div>
          <form onSubmit={apply} noValidate>
            <FilterFields
              values={values}
              onChange={setValues}
              rangeError={rangeError}
              t={t}
            />
            <Button type="submit" className="mt-5 w-full">
              {t("Apply filters", "Appliquer les filtres", "تطبيق عوامل التصفية", "Aplicar filtros")}
            </Button>
          </form>
        </div>
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {t("Filter", "Filtrer", "تصفية", "Filtrar")}
          {activeCount > 0 ? (
            <span className="tabular rounded-xs bg-terra-subtle px-1.5 py-0.5 text-xs font-semibold text-terra-deep">
              {activeCount}
            </span>
          ) : null}
        </button>

        <Modal
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title={t("Filter properties", "Filtrer les biens", "تصفية العقارات", "Filtrar inmuebles")}
          size="md"
          footer={
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <Button type="button" variant="secondary" onClick={reset}>
                {t("Reset", "Réinitialiser", "إعادة تعيين", "Restablecer")}
              </Button>
              <Button type="submit" form={sheetFormId} className="sm:min-w-40">
                {t("Apply", "Appliquer", "تطبيق", "Aplicar")}
              </Button>
            </div>
          }
        >
          <form id={sheetFormId} onSubmit={apply} noValidate>
            <FilterFields
              values={values}
              onChange={setValues}
              rangeError={rangeError}
              t={t}
            />
          </form>
        </Modal>
      </div>
    </>
  );
}
