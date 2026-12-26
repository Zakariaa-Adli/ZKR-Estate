"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useLocale } from "@/components/providers/locale-provider";
import {
  MOROCCAN_CITIES,
  PROPERTY_TYPES_STORED,
  propertyTypeLabel
} from "@/lib/labels";
import { cn } from "@/lib/utils";

const fieldClass = "h-12 bg-white/90 md:h-12 dark:bg-surface";

/**
 * Hero property search. Submits to /properties with the existing query
 * parameters (status, city, type, bedrooms, maxPrice). The panel has a
 * light-mode translucent surface with backdrop blur (see globals.css);
 * dark mode keeps a solid surface.
 */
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
      className="hero-search-panel p-4 sm:p-5 lg:p-6"
    >
      <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-end">
        <div className="w-full lg:w-auto">
          <p
            id={`${listId}-transaction`}
            className="mb-1.5 text-[13px] font-semibold leading-[18px] text-fg"
          >
            {t("Transaction", "Transaction", "نوع المعاملة", "Tipo de operación")}
          </p>
          <div
            role="group"
            aria-labelledby={`${listId}-transaction`}
            className="inline-flex h-12 w-full items-center rounded-sm border border-line bg-white/55 p-0.5 dark:bg-subtle sm:w-auto"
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
                  className={cn(
                    "min-h-11 flex-1 rounded-xs px-5 text-sm transition-colors duration-fast sm:flex-none",
                    selected
                      ? "bg-fg font-semibold text-page shadow-xs"
                      : "font-medium text-muted hover:text-fg"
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
          value={city}
          onChange={(event) => setCity(event.target.value)}
          autoComplete="off"
          leading={
            <MapPin
              className="h-4 w-4 text-zellige dark:text-zellige-light"
              aria-hidden="true"
            />
          }
          className={cn(fieldClass, "text-base font-medium md:text-[15px]")}
        />
        <datalist id={listId}>
          {MOROCCAN_CITIES.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <Button type="submit" size="lg" className="h-12 w-full px-6 lg:w-auto">
          <Search className="h-4 w-4" aria-hidden="true" />
          {t("Search", "Rechercher", "بحث", "Buscar")}
        </Button>
      </div>

      <div className="mt-4 grid gap-3 border-t border-fg/10 pt-4 dark:border-line xs:grid-cols-2 sm:grid-cols-3">
        <div className="xs:col-span-2 sm:col-span-1">
          <Select
            label={t("Property type", "Type de bien", "نوع العقار", "Tipo de inmueble")}
            value={type}
            onChange={(event) => setType(event.target.value)}
            className={fieldClass}
            options={[
              { value: "", label: t("All types", "Tous les types", "كل الأنواع", "Todos los tipos") },
              ...PROPERTY_TYPES_STORED.map((value) => ({
                value,
                label: propertyTypeLabel(value, t)
              }))
            ]}
          />
        </div>

        <Select
          label={t("Bedrooms", "Chambres", "الغرف", "Dormitorios")}
          value={bedrooms}
          onChange={(event) => setBedrooms(event.target.value)}
          className={fieldClass}
          options={[
            { value: "", label: t("Any", "Indifférent", "الكل", "Indiferente") },
            { value: "1", label: "1+" },
            { value: "2", label: "2+" },
            { value: "3", label: "3+" },
            { value: "4", label: "4+" },
            { value: "5", label: "5+" }
          ]}
        />

        <div className="w-full">
          <label
            htmlFor={`${listId}-budget`}
            className="mb-1.5 block text-[13px] font-semibold leading-[18px] text-fg"
          >
            {t("Max budget", "Budget max", "الميزانية القصوى", "Presupuesto máx.")}
          </label>
          <div className="relative">
            <input
              id={`${listId}-budget`}
              type="number"
              dir="ltr"
              inputMode="numeric"
              min={0}
              step={10000}
              placeholder="2 500 000"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              aria-describedby={`${listId}-budget-unit`}
              className="field-control h-12 pl-3 pr-11 text-start text-base md:h-12 md:text-sm sm:pr-16 bg-white/90 dark:bg-surface"
            />
            <span
              id={`${listId}-budget-unit`}
              className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-muted sm:pr-3.5"
            >
              MAD
            </span>
          </div>
        </div>
      </div>
    </form>
  );
}
