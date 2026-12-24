"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  UserRound,
  Check,
  X
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/providers/toast-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { appointmentStatusMeta } from "@/lib/labels";
import { formatDate } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface Appointment {
  id: string;
  date: string;
  notes: string | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  user: { id: string; name: string; email: string; avatar?: string | null };
  property: {
    id: string;
    title: string;
    city: string;
    agent: { id: string; name: string };
  };
}

export function AppointmentsView({ mode }: { mode: "personal" | "admin" }) {
  const { locale, t } = useLocale();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [me, setMe] = useState<SessionUser | null>(null);
  const [canManage, setCanManage] = useState(mode === "admin");
  const [tab, setTab] = useState("upcoming");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    appointment: Appointment;
    nextStatus: "CANCELLED";
  } | null>(null);

  const refresh = useCallback(async () => {
    setLoadError(false);
    try {
      const url =
        mode === "admin" ? "/api/appointments?scope=all" : "/api/appointments";
      const [res, sessionRes] = await Promise.all([
        fetch(url),
        fetch("/api/auth/session")
      ]);
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setAppointments(Array.isArray(data) ? data : []);
      const session = sessionRes.ok ? await sessionRes.json().catch(() => null) : null;
      const sessionUser = session?.user as SessionUser | undefined;
      if (sessionUser) {
        setMe(sessionUser);
        if (mode === "personal") {
          setCanManage(sessionUser.role === "AGENT" || sessionUser.role === "ADMIN");
        }
      }
    } catch {
      setLoadError(true);
    }
  }, [mode]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await refresh();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const updateStatus = async (
    appointment: Appointment,
    status: "CONFIRMED" | "CANCELLED"
  ) => {
    setUpdatingId(appointment.id);
    try {
      const res = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: appointment.id, status })
      });
      if (!res.ok) throw new Error("Request failed");
      showToast(
        status === "CONFIRMED"
          ? t("Rendez-vous confirmé.", "تم تأكيد الموعد.")
          : t("Rendez-vous annulé.", "تم إلغاء الموعد."),
        status === "CONFIRMED" ? "success" : "info"
      );
      await refresh();
    } catch {
      showToast(
        t(
          "La mise à jour du rendez-vous a échoué. Réessayez.",
          "تعذّر تحديث الموعد. حاول مرة أخرى."
        ),
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const [now] = useState(() => Date.now());
  const { upcoming, past } = useMemo(() => {
    const up: Appointment[] = [];
    const prev: Appointment[] = [];
    appointments.forEach((a) => {
      const isFuture = new Date(a.date).getTime() >= now;
      if (isFuture && a.status !== "CANCELLED") up.push(a);
      else prev.push(a);
    });
    up.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    prev.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return { upcoming: up, past: prev };
  }, [appointments, now]);

  const visible =
    tab === "upcoming" ? upcoming : tab === "past" ? past : [...upcoming, ...past];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={mode === "admin" ? t("Administration", "الإدارة") : t("Mon espace", "مساحتي")}
        title={mode === "admin" ? t("Rendez-vous", "المواعيد") : t("Mes rendez-vous", "مواعيدي")}
        description={
          mode === "admin"
            ? t(
                "Toutes les demandes de visite de la plateforme.",
                "جميع طلبات الزيارة على المنصة."
              )
            : canManage
              ? t(
                  "Gérez les demandes de visite pour vos biens.",
                  "أدر طلبات الزيارة لعقاراتك."
                )
              : t(
                  "Suivez vos demandes de visite et leur statut.",
                  "تابع طلبات زيارتك وحالتها."
                )
        }
      />

      {!loading && !loadError && appointments.length > 0 ? (
        <Tabs
          label={t("Filtrer les rendez-vous", "تصفية المواعيد")}
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "upcoming", label: t("À venir", "القادمة"), count: upcoming.length },
            { id: "past", label: t("Passés et annulés", "السابقة والملغاة"), count: past.length },
            { id: "all", label: t("Tous", "الكل"), count: appointments.length }
          ]}
        />
      ) : null}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          <span className="sr-only">{t("Chargement des rendez-vous…", "جارٍ تحميل المواعيد…")}</span>
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Impossible de charger les rendez-vous.", "تعذّر تحميل المواعيد.")}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoading(true);
                void refresh().finally(() => setLoading(false));
              }}
            >
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t("Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.")}
        </Alert>
      ) : visible.length === 0 ? (
        <Empty
          icon={<CalendarDays className="h-6 w-6" />}
          title={
            appointments.length === 0
              ? t("Aucun rendez-vous pour le moment", "لا توجد مواعيد حاليًا")
              : t("Aucun rendez-vous dans cette vue", "لا توجد مواعيد في هذا العرض")
          }
          description={
            appointments.length === 0
              ? t(
                  "Demandez une visite depuis la page d'un bien pour la retrouver ici.",
                  "اطلب زيارة من صفحة أي عقار لتجدها هنا."
                )
              : t("Changez d'onglet pour voir les autres rendez-vous.", "جرّب تبويبًا آخر لعرض بقية المواعيد.")
          }
          action={
            appointments.length === 0 ? (
              <ButtonLink href="/properties">
                {t("Parcourir les biens", "تصفح العقارات")}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <ul className="border-t-2 border-fg/80">
          {visible.map((appointment) => {
            const meta = appointmentStatusMeta(appointment.status);
            const isFuture = new Date(appointment.date).getTime() >= now;
            const isBookingUser = me ? appointment.user.id === me.id : false;
            const busy = updatingId === appointment.id;

            return (
              <li key={appointment.id} className="border-b border-line py-5 last:border-b-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-medium leading-snug text-fg">
                      <Link
                        href={`/properties/${appointment.property.id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {appointment.property.title}
                      </Link>
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {appointment.property.city}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <bdi>{formatDate(appointment.date, locale, true)}</bdi>
                      </span>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {canManage
                        ? `${t("Demandé par", "طلب من طرف")} ${appointment.user.name}`
                        : `${t("Agent", "الوكيل")} : ${appointment.property.agent.name}`}
                    </p>
                  </div>
                  <Badge tone={meta.tone}>{t(meta.fr, meta.ar)}</Badge>
                </div>

                {appointment.notes ? (
                  <p className="mt-3 rounded-sm bg-subtle px-3 py-2 text-sm leading-relaxed text-fg">
                    <span className="font-semibold">{t("Notes", "ملاحظات")} : </span>
                    {appointment.notes}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap gap-2">
                  {canManage && appointment.status === "PENDING" ? (
                    <>
                      <Button
                        size="sm"
                        loading={busy}
                        onClick={() => void updateStatus(appointment, "CONFIRMED")}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {t("Confirmer", "تأكيد")}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busy}
                        onClick={() =>
                          setConfirmAction({ appointment, nextStatus: "CANCELLED" })
                        }
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        {t("Refuser", "رفض")}
                      </Button>
                    </>
                  ) : null}

                  {canManage && appointment.status === "CONFIRMED" && isFuture ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() =>
                        setConfirmAction({ appointment, nextStatus: "CANCELLED" })
                      }
                    >
                      {t("Annuler le rendez-vous", "إلغاء الموعد")}
                    </Button>
                  ) : null}

                  {!canManage && isBookingUser && appointment.status !== "CANCELLED" && isFuture ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() =>
                        setConfirmAction({ appointment, nextStatus: "CANCELLED" })
                      }
                    >
                      {t("Annuler le rendez-vous", "إلغاء الموعد")}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={t("Annuler ce rendez-vous ?", "إلغاء هذا الموعد؟")}
        description={
          confirmAction
            ? t(
                `La visite de « ${confirmAction.appointment.property.title} » sera annulée. Cette action est définitive.`,
                `سيتم إلغاء زيارة « ${confirmAction.appointment.property.title} ». لا يمكن التراجع عن هذا الإجراء.`
              )
            : ""
        }
        confirmLabel={t("Annuler le rendez-vous", "إلغاء الموعد")}
        cancelLabel={t("Retour", "رجوع")}
        destructive
        loading={updatingId !== null}
        onCancel={() => {
          if (!updatingId) setConfirmAction(null);
        }}
        onConfirm={() => {
          if (!confirmAction) return;
          const target = confirmAction.appointment;
          void updateStatus(target, "CANCELLED").then(() => setConfirmAction(null));
        }}
      />
    </div>
  );
}
