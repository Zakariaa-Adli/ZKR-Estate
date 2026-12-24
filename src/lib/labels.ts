import type { Translator } from "@/lib/i18n";

export type BadgeTone =
  | "sale"
  | "rent"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "feature";

const PROPERTY_STATUS: Record<
  string,
  { fr: string; ar: string; tone: BadgeTone }
> = {
  FOR_SALE: { fr: "À vendre", ar: "للبيع", tone: "sale" },
  FOR_RENT: { fr: "À louer", ar: "للكراء", tone: "rent" },
  SOLD: { fr: "Vendu", ar: "مُباع", tone: "neutral" },
  RENTED: { fr: "Loué", ar: "مُكترى", tone: "neutral" }
};

export function propertyStatusMeta(status: string) {
  return (
    PROPERTY_STATUS[status] ?? {
      fr: status,
      ar: status,
      tone: "neutral" as BadgeTone
    }
  );
}

export function propertyStatusLabel(status: string, t: Translator): string {
  const meta = propertyStatusMeta(status);
  return t(meta.fr, meta.ar);
}

const APPOINTMENT_STATUS: Record<
  string,
  { fr: string; ar: string; tone: BadgeTone }
> = {
  PENDING: { fr: "En attente", ar: "قيد الانتظار", tone: "warning" },
  CONFIRMED: { fr: "Confirmé", ar: "مؤكد", tone: "success" },
  CANCELLED: { fr: "Annulé", ar: "ملغى", tone: "danger" }
};

export function appointmentStatusMeta(status: string) {
  return (
    APPOINTMENT_STATUS[status] ?? {
      fr: status,
      ar: status,
      tone: "neutral" as BadgeTone
    }
  );
}

export function appointmentStatusLabel(status: string, t: Translator): string {
  const meta = appointmentStatusMeta(status);
  return t(meta.fr, meta.ar);
}

const ROLES: Record<string, { fr: string; ar: string; tone: BadgeTone }> = {
  VISITOR: { fr: "Visiteur", ar: "زائر", tone: "neutral" },
  USER: { fr: "Utilisateur", ar: "مستخدم", tone: "neutral" },
  AGENT: { fr: "Agent", ar: "وكيل", tone: "info" },
  ADMIN: { fr: "Administrateur", ar: "مسؤول", tone: "sale" }
};

export function roleMeta(role: string) {
  return (
    ROLES[role] ?? { fr: role, ar: role, tone: "neutral" as BadgeTone }
  );
}

export function roleLabel(role: string, t: Translator): string {
  const meta = roleMeta(role);
  return t(meta.fr, meta.ar);
}

const PROPERTY_TYPES: Record<string, { fr: string; ar: string }> = {
  Apartment: { fr: "Appartement", ar: "شقة" },
  House: { fr: "Maison", ar: "منزل" },
  Condo: { fr: "Résidence", ar: "إقامة" },
  Villa: { fr: "Villa", ar: "فيلا" },
  Penthouse: { fr: "Penthouse", ar: "بنتهاوس" },
  Loft: { fr: "Loft", ar: "لوفت" },
  Studio: { fr: "Studio", ar: "استوديو" },
  Land: { fr: "Terrain", ar: "أرض" }
};

/** Stored values stay as-is; only display labels are localized. */
export const PROPERTY_TYPES_STORED = Object.keys(PROPERTY_TYPES);

export function propertyTypeLabel(type: string, t: Translator): string {
  const meta = PROPERTY_TYPES[type];
  if (!meta) return type;
  return t(meta.fr, meta.ar);
}

export const MOROCCAN_CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Tanger",
  "Agadir",
  "Fès",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan"
];
