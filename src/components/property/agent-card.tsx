"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Heart,
  Loader2,
  Mail,
  MessageSquare,
  Phone
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/components/providers/locale-provider";
import { useToast } from "@/components/providers/toast-provider";
import { useFavorite } from "@/components/property/favorite-button";
import { formatDate, formatPrice, toLocalDateTimeInput, cn } from "@/lib/utils";
import { propertyStatusLabel } from "@/lib/labels";
import type { SessionUser } from "@/types";

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    phone: string | null;
  };
  propertyId: string;
  propertyTitle: string;
  price: number;
  status: string;
  isFavorite: boolean;
  user: SessionUser | null;
}

type AppointmentSuccess = {
  title: string;
  dateLabel: string;
};

export function AgentCard({
  agent,
  propertyId,
  propertyTitle,
  price,
  status,
  isFavorite,
  user
}: AgentCardProps) {
  const { locale, t } = useLocale();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const [contactOpen, setContactOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState<string | null>(null);
  const [messageSending, setMessageSending] = useState(false);

  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [minDateTime, setMinDateTime] = useState("");
  const [appointmentError, setAppointmentError] = useState<string | null>(null);
  const [appointmentSending, setAppointmentSending] = useState(false);
  const [appointmentSuccess, setAppointmentSuccess] = useState<AppointmentSuccess | null>(null);

  const { favorited, pending: favoritePending, toggle: toggleFavorite } = useFavorite({
    propertyId,
    propertyTitle,
    initialFavorite: isFavorite,
    isAuthenticated: Boolean(user)
  });

  const requireLogin = () => {
    router.push(`/login?callbackUrl=${encodeURIComponent(pathname || `/properties/${propertyId}`)}`);
  };

  const openContact = () => {
    if (!user) {
      requireLogin();
      return;
    }
    setMessageError(null);
    setContactOpen(true);
  };

  const openAppointment = () => {
    if (!user) {
      requireLogin();
      return;
    }
    setAppointmentError(null);
    setAppointmentSuccess(null);
    setMinDateTime(toLocalDateTimeInput(new Date()));
    setAppointmentOpen(true);
  };

  const sendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    if (messageSending) return;
    const content = message.trim();
    if (!content) {
      setMessageError(
        t("Écrivez un message avant l'envoi.", "اكتب رسالة قبل الإرسال.")
      );
      return;
    }
    setMessageError(null);
    setMessageSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, receiverId: agent.id })
      });
      if (res.status === 401) {
        requireLogin();
        return;
      }
      if (!res.ok) {
        setMessageError(
          res.status === 429
            ? t(
                "Trop de messages envoyés. Patientez un instant avant de réessayer.",
                "أرسلت رسائل كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى."
              )
            : t(
                "Le message n'a pas pu être envoyé. Réessayez.",
                "تعذّر إرسال الرسالة. حاول مرة أخرى."
              )
        );
        return;
      }
      setContactOpen(false);
      setMessage("");
      showToast(t("Message envoyé", "تم إرسال الرسالة"), "success");
    } catch {
      setMessageError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setMessageSending(false);
    }
  };

  const requestAppointment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (appointmentSending) return;
    if (!date || Number.isNaN(new Date(date).getTime())) {
      setAppointmentError(
        t("Choisissez une date et une heure pour la visite.", "اختر تاريخًا ووقتًا للزيارة.")
      );
      return;
    }
    if (new Date(date).getTime() <= Date.now()) {
      setAppointmentError(
        t(
          "Choisissez une date et une heure à venir.",
          "اختر تاريخًا ووقتًا في المستقبل."
        )
      );
      return;
    }
    setAppointmentError(null);
    setAppointmentSending(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: new Date(date).toISOString(),
          notes: notes.trim() || undefined,
          propertyId
        })
      });
      if (res.status === 401) {
        requireLogin();
        return;
      }
      if (!res.ok) {
        setAppointmentError(
          res.status === 429
            ? t(
                "Trop de demandes de visite. Patientez un instant avant de réessayer.",
                "طلبات زيارة كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى."
              )
            : t(
                "La demande de visite n'a pas pu être envoyée. Réessayez.",
                "تعذّر إرسال طلب الزيارة. حاول مرة أخرى."
              )
        );
        return;
      }
      setAppointmentSuccess({
        title: propertyTitle,
        dateLabel: formatDate(date, locale, true)
      });
      setDate("");
      setNotes("");
    } catch {
      setAppointmentError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setAppointmentSending(false);
    }
  };

  const favoriteLabel = favorited
    ? t("Retirer des favoris", "إزالة من المفضلة")
    : t("Ajouter aux favoris", "إضافة إلى المفضلة");

  return (
    <>
      <div className="space-y-4">
        <section
          aria-labelledby="agent-card-name"
          className="overflow-hidden rounded-md border border-line bg-surface"
        >
          <div className="bg-ink-atl px-5 py-5 text-on-ink">
            <p className="text-xs font-semibold text-on-ink-muted">{t("Prix", "السعر")}</p>
            <p className="tabular mt-1.5 font-display text-[2rem] font-semibold leading-none tracking-[-0.01em] text-on-ink">
              <bdi dir="ltr">{formatPrice(price, status, locale)}</bdi>
            </p>
            <p className="mt-2 text-xs text-on-ink-muted">
              {propertyStatusLabel(status, t)}
            </p>
          </div>
          <div className="p-5">
          <p className="text-[13px] font-semibold text-muted">
            {t("Annonce publiée par", "أُعلن عنه بواسطة")}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={agent.name} src={agent.avatar} size={56} />
            <div className="min-w-0">
              <h2 id="agent-card-name" className="truncate text-base font-semibold text-fg">
                {agent.name}
              </h2>
              <p className="text-xs text-muted">{t("Contact via ZKR Estate", "التواصل عبر ZKR Estate")}</p>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <a
              href={`mailto:${agent.email}`}
              className="flex items-start gap-2 rounded-sm text-fg underline-offset-4 hover:underline"
            >
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0 break-all">{agent.email}</span>
            </a>
            {agent.phone ? (
              <a
                href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-2 rounded-sm text-fg underline-offset-4 hover:underline"
              >
                <Phone className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <bdi dir="ltr">{agent.phone}</bdi>
              </a>
            ) : null}
          </div>

          <div className="mt-5 space-y-2">
            <Button type="button" className="w-full" onClick={openAppointment}>
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {t("Demander une visite", "طلب زيارة")}
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={openContact}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              {t("Contacter", "مراسلة")}
            </Button>
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={favoritePending}
              aria-pressed={favorited}
              aria-label={`${favoriteLabel} : ${propertyTitle}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg transition-colors duration-fast hover:bg-subtle disabled:opacity-60"
            >
              {favoritePending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Heart
                  className={cn("h-4 w-4", favorited && "text-terra")}
                  fill={favorited ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              )}
              {favoriteLabel}
            </button>
          </div>
          </div>
        </section>
      </div>

      {/* Mobile sticky action bar */}
      <div className="stack-safe fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-surface px-4 pt-3 lg:hidden">
        <p className="tabular min-w-0 flex-1 whitespace-nowrap font-display text-lg font-semibold leading-tight text-terra-deep dark:text-terra">
          <bdi dir="ltr">{formatPrice(price, status, locale)}</bdi>
        </p>
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favoritePending}
          aria-pressed={favorited}
          aria-label={`${favoriteLabel} : ${propertyTitle}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-control bg-surface text-fg hover:bg-subtle disabled:opacity-60"
        >
          {favoritePending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Heart
              className={cn("h-[18px] w-[18px]", favorited && "text-terra")}
              fill={favorited ? "currentColor" : "none"}
              aria-hidden="true"
            />
          )}
        </button>
        <Button type="button" className="w-full shrink-0 sm:w-auto" onClick={openAppointment}>
          <Calendar className="h-4 w-4" aria-hidden="true" />
          {t("Demander une visite", "طلب زيارة")}
        </Button>
      </div>

      <Modal
        open={contactOpen}
        onClose={() => {
          if (!messageSending) setContactOpen(false);
        }}
        title={t("Contacter l'agent", "مراسلة الوكيل")}
        description={propertyTitle}
        size="md"
        initialFocusSelector="textarea"
      >
        <form onSubmit={sendMessage} className="space-y-4" noValidate>
          <Textarea
            label={t("Votre message", "رسالتك")}
            placeholder={t(
              "Bonjour, je souhaite avoir plus d'informations sur ce bien…",
              "مرحبًا، أرغب في الحصول على مزيد من المعلومات حول هذا العقار…"
            )}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={2000}
            required
            error={messageError ?? undefined}
          />
          <p className="-mt-2 text-end text-xs text-muted tabular" aria-live="off">
            {message.length} / 2000
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setContactOpen(false)}
              disabled={messageSending}
            >
              {t("Annuler", "إلغاء")}
            </Button>
            <Button type="submit" loading={messageSending}>
              {messageSending ? t("Envoi…", "إرسال…") : t("Envoyer le message", "إرسال الرسالة")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={appointmentOpen}
        onClose={() => {
          if (!appointmentSending) {
            setAppointmentOpen(false);
            setAppointmentSuccess(null);
          }
        }}
        title={t("Demander une visite", "طلب زيارة")}
        description={propertyTitle}
        size="md"
        initialFocusSelector={appointmentSuccess ? '[data-success-close="true"]' : "#appointment-date"}
      >
        {appointmentSuccess ? (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-fg">
                {t("Demande de visite envoyée", "تم إرسال طلب الزيارة")}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {t(
                  "L'agent recevra votre demande et pourra la confirmer depuis son espace.",
                  "سيستلم الوكيل طلبك ويمكنه تأكيده من مساحته."
                )}
              </p>
            </div>
            <dl className="space-y-2 rounded-md border border-line bg-subtle p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">{t("Bien", "العقار")}</dt>
                <dd className="font-semibold text-fg">{appointmentSuccess.title}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">{t("Date demandée", "التاريخ المطلوب")}</dt>
                <dd className="font-semibold text-fg">{appointmentSuccess.dateLabel}</dd>
              </div>
            </dl>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                data-success-close="true"
                onClick={() => {
                  setAppointmentOpen(false);
                  setAppointmentSuccess(null);
                }}
              >
                {t("Fermer", "إغلاق")}
              </Button>
              <ButtonLink href="/dashboard/appointments" onClick={() => setAppointmentOpen(false)}>
                {t("Voir mes rendez-vous", "عرض مواعيدي")}
              </ButtonLink>
            </div>
          </div>
        ) : (
          <form onSubmit={requestAppointment} className="space-y-4" noValidate>
            <Input
              id="appointment-date"
              label={t("Date et heure de la visite", "تاريخ ووقت الزيارة")}
              type="datetime-local"
              value={date}
              min={minDateTime || undefined}
              onChange={(event) => setDate(event.target.value)}
              helper={t("Heure de Casablanca. Choisissez un créneau à venir.", "بتوقيت الدار البيضاء. اختر موعدًا قادمًا.")}
              required
            />
            <Textarea
              label={t("Notes (facultatif)", "ملاحظات (اختياري)")}
              placeholder={t(
                "Précisez vos disponibilités ou vos questions…",
                "اذكر أوقات توفرك أو أسئلتك…"
              )}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={1000}
              rows={3}
            />
            <p className="-mt-2 text-end text-xs text-muted tabular">
              {notes.length} / 1000
            </p>
            {appointmentError ? (
              <Alert variant="error">{appointmentError}</Alert>
            ) : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAppointmentOpen(false)}
                disabled={appointmentSending}
              >
                {t("Annuler", "إلغاء")}
              </Button>
              <Button type="submit" loading={appointmentSending}>
                {appointmentSending
                  ? t("Envoi…", "إرسال…")
                  : t("Demander une visite", "طلب زيارة")}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
