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

type LabelMeta = {
  en: string;
  fr: string;
  ar: string;
  es: string;
  tone: BadgeTone;
};

const PROPERTY_STATUS: Record<string, LabelMeta> = {
  FOR_SALE: {
    en: "For sale",
    fr: "À vendre",
    ar: "للبيع",
    es: "En venta",
    tone: "sale"
  },
  FOR_RENT: {
    en: "For rent",
    fr: "À louer",
    ar: "للكراء",
    es: "En alquiler",
    tone: "rent"
  },
  SOLD: {
    en: "Sold",
    fr: "Vendu",
    ar: "مُباع",
    es: "Vendido",
    tone: "neutral"
  },
  RENTED: {
    en: "Rented",
    fr: "Loué",
    ar: "مُكترى",
    es: "Alquilado",
    tone: "neutral"
  }
};

export function propertyStatusMeta(status: string): LabelMeta {
  return (
    PROPERTY_STATUS[status] ?? {
      en: status,
      fr: status,
      ar: status,
      es: status,
      tone: "neutral" as BadgeTone
    }
  );
}

export function propertyStatusLabel(status: string, t: Translator): string {
  const meta = propertyStatusMeta(status);
  return t(meta.en, meta.fr, meta.ar, meta.es);
}

const APPOINTMENT_STATUS: Record<string, LabelMeta> = {
  PENDING: {
    en: "Pending",
    fr: "En attente",
    ar: "قيد الانتظار",
    es: "Pendiente",
    tone: "warning"
  },
  CONFIRMED: {
    en: "Confirmed",
    fr: "Confirmé",
    ar: "مؤكد",
    es: "Confirmada",
    tone: "success"
  },
  CANCELLED: {
    en: "Cancelled",
    fr: "Annulé",
    ar: "ملغى",
    es: "Cancelada",
    tone: "danger"
  }
};

export function appointmentStatusMeta(status: string): LabelMeta {
  return (
    APPOINTMENT_STATUS[status] ?? {
      en: status,
      fr: status,
      ar: status,
      es: status,
      tone: "neutral" as BadgeTone
    }
  );
}

export function appointmentStatusLabel(status: string, t: Translator): string {
  const meta = appointmentStatusMeta(status);
  return t(meta.en, meta.fr, meta.ar, meta.es);
}

const ROLES: Record<string, LabelMeta> = {
  VISITOR: {
    en: "Visitor",
    fr: "Visiteur",
    ar: "زائر",
    es: "Visitante",
    tone: "neutral"
  },
  USER: {
    en: "User",
    fr: "Utilisateur",
    ar: "مستخدم",
    es: "Usuario",
    tone: "neutral"
  },
  AGENT: {
    en: "Agent",
    fr: "Agent",
    ar: "وكيل",
    es: "Agente",
    tone: "info"
  },
  ADMIN: {
    en: "Administrator",
    fr: "Administrateur",
    ar: "مسؤول",
    es: "Administrador",
    tone: "sale"
  }
};

export function roleMeta(role: string): LabelMeta {
  return (
    ROLES[role] ?? {
      en: role,
      fr: role,
      ar: role,
      es: role,
      tone: "neutral" as BadgeTone
    }
  );
}

export function roleLabel(role: string, t: Translator): string {
  const meta = roleMeta(role);
  return t(meta.en, meta.fr, meta.ar, meta.es);
}

type TypeMeta = { en: string; fr: string; ar: string; es: string };

const PROPERTY_TYPES: Record<string, TypeMeta> = {
  Apartment: { en: "Apartment", fr: "Appartement", ar: "شقة", es: "Apartamento" },
  House: { en: "House", fr: "Maison", ar: "منزل", es: "Casa" },
  Condo: { en: "Condo", fr: "Résidence", ar: "إقامة", es: "Residencial" },
  Villa: { en: "Villa", fr: "Villa", ar: "فيلا", es: "Villa" },
  Penthouse: { en: "Penthouse", fr: "Penthouse", ar: "بنتهاوس", es: "Ático" },
  Loft: { en: "Loft", fr: "Loft", ar: "لوفت", es: "Loft" },
  Studio: { en: "Studio", fr: "Studio", ar: "استوديو", es: "Estudio" },
  Land: { en: "Land", fr: "Terrain", ar: "أرض", es: "Terreno" }
};

/** Stored values stay as-is; only display labels are localized. */
export const PROPERTY_TYPES_STORED = Object.keys(PROPERTY_TYPES);

export function propertyTypeLabel(type: string, t: Translator): string {
  const meta = PROPERTY_TYPES[type];
  if (!meta) return type;
  return t(meta.en, meta.fr, meta.ar, meta.es);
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
