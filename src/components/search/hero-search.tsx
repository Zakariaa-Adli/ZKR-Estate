"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MOROCCAN_CITIES,
  PROPERTY_TYPES_STORED,
  propertyTypeLabel
} from "@/lib/labels";

/** Compact hero search. Submits to /properties with existing query params. */
export function HeroSearch() {
  const { t } = useLocale();
  const router = useRouter();
  const listId = useId();
  const [status, setStatus] = useState<"FOR_SALE" | "FOR_RENT">("FOR_SALE");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("status", status);
    if (city.trim()) params.set("city", city.trim());
    if (type) params.set("type", type);
    if (bedrooms) params.set("bedrooms", bedrooms);
    if (maxPrice && Number(maxPrice) > 0) params.set("maxPrice", maxPrice);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <form
      role="search"
      aria-label={t("Search for a property", "Rechercher un bien", "البحث عن عقار", "Buscar un inmueble")}
      onSubmit={submit}
      className="surface-panel p-4 shadow-sm sm:p-5"
    >
      <div
        role="group"
        aria-label={t("Transaction", "Transaction", "نوع المعاملة", "Tipo de operación")}
        className="inline-flex rounded-sm border border-line bg-subtle p-0.5"
      >
        {(
          [
            { value: "FOR_SALE", label: t("Buy", "Acheter", "شراء", "Comprar") },
            { value: "FOR_RENT", label: t("Rent", "Louer", "كراء", "Alquilar") }
          ] as const
        ).map((option) => {
          const selected = status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setStatus(option.value)}
              className={
                selected
                  ? "min-h-10 rounded-xs bg-surface px-4 text-sm font-semibold text-fg shadow-xs"
                  : "min-h-10 rounded-xs px-4 text-sm font-medium text-muted hover:text-fg"
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_1fr_auto] lg:items-end">
        <Input
          label={t("City", "Ville", "المدينة", "Ciudad")}
          placeholder={t("Casablanca, Rabat…", "Casablanca, Rabat…", "الدار البيضاء، الرباط…", "Casablanca, Rabat…")}
          list={listId}
          value={city}
          onChange={(event) => setCity(event.target.value)}
          autoComplete="off"
        />
        <datalist id={listId}>
          {MOROCCAN_CITIES.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <Select
          label={t("Property type", "Type de bien", "نوع العقار", "Tipo de inmueble")}
          value={type}
          onChange={(event) => setType(event.target.value)}
          options={[
            { value: "", label: t("All types", "Tous les types", "كل الأنواع", "Todos los tipos") },
            ...PROPERTY_TYPES_STORED.map((value) => ({
              value,
              label: propertyTypeLabel(value, t)
            }))
          ]}
        />

        <Select
          label={t("Bedrooms", "Chambres", "الغرف", "Dormitorios")}
          value={bedrooms}
          onChange={(event) => setBedrooms(event.target.value)}
          options={[
            { value: "", label: t("Any", "Indifférent", "الكل", "Indiferente") },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
            { value: "4", label: "4+" },
            { value: "5", label: "5+" }
          ]}
        />

        <Input
          label={t("Max budget (MAD)", "Budget max (MAD)", "الميزانية القصوى (MAD)", "Presupuesto máx. (MAD)")}
          type="number"
          dir="ltr"
          inputMode="numeric"
          min={0}
          step={10000}
          placeholder="2 500 000"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
        />

        <Button type="submit" size="lg" className="w-full lg:w-auto">
          <Search className="h-4 w-4" aria-hidden="true" />
          {t("Search", "Rechercher", "بحث", "Buscar")}
        </Button>
      </div>
    </form>
  );
}
