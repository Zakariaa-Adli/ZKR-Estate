"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import { formatDate, formatPriceParts, toLocalDateTimeInput, cn } from "@/lib/utils";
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

  const [footerVisible, setFooterVisible] = useState(false);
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

  // Hide the fixed action bar while the page footer is in view so the footer
  // is never covered by it at the end of the page.
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setFooterVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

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
        t("Write a message before sending.", "Écrivez un message avant l'envoi.", "اكتب رسالة قبل الإرسال.", "Escribe un mensaje antes de enviar.")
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
            ? t("Too many messages sent. Wait a moment before trying again.", "Trop de messages envoyés. Patientez un instant avant de réessayer.", "أرسلت رسائل كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى.", "Demasiados mensajes enviados. Espera un momento antes de intentarlo de nuevo.")
            : t("The message could not be sent. Try again.", "Le message n'a pas pu être envoyé. Réessayez.", "تعذّر إرسال الرسالة. حاول مرة أخرى.", "No se pudo enviar el mensaje. Inténtalo de nuevo.")
        );
        return;
      }
      setContactOpen(false);
      setMessage("");
      showToast(t("Message sent", "Message envoyé", "تم إرسال الرسالة", "Mensaje enviado"), "success");
    } catch {
      setMessageError(
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo.")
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
        t("Choose a date and time for the viewing.", "Choisissez une date et une heure pour la visite.", "اختر تاريخًا ووقتًا للزيارة.", "Elige una fecha y una hora para la visita.")
      );
      return;
    }
    if (new Date(date).getTime() <= Date.now()) {
      setAppointmentError(
        t("Choose a future date and time.", "Choisissez une date et une heure à venir.", "اختر تاريخًا ووقتًا في المستقبل.", "Elige una fecha y una hora futuras.")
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
            ? t("Too many viewing requests. Wait a moment before trying again.", "Trop de demandes de visite. Patientez un instant avant de réessayer.", "طلبات زيارة كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى.", "Demasiadas solicitudes de visita. Espera un momento antes de intentarlo de nuevo.")
            : t("The viewing request could not be sent. Try again.", "La demande de visite n'a pas pu être envoyée. Réessayez.", "تعذّر إرسال طلب الزيارة. حاول مرة أخرى.", "No se pudo enviar la solicitud de visita. Inténtalo de nuevo.")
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
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo.")
      );
    } finally {
      setAppointmentSending(false);
    }
  };

  const priceParts = formatPriceParts(price, status, locale);

  const favoriteLabel = favorited
    ? t("Remove from favorites", "Retirer des favoris", "إزالة من المفضلة", "Quitar de favoritos")
    : t("Add to favorites", "Ajouter aux favoris", "إضافة إلى المفضلة", "Añadir a favoritos");

  return (
    <>
      <div className="space-y-4">
        <section
          aria-labelledby="agent-card-name"
          className="overflow-hidden rounded-md border border-line bg-surface"
        >
          <div className="bg-ink-atl px-5 py-5 text-on-ink">
            <p className="text-xs font-semibold text-on-ink-muted">{t("Price", "Prix", "السعر", "Precio")}</p>
            <p className="tabular mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-display font-semibold tracking-[-0.01em] text-on-ink">
              <bdi dir="ltr" className="whitespace-nowrap text-[1.75rem] leading-none sm:text-[2rem]">
                {priceParts.amount}
              </bdi>
              {priceParts.suffix ? (
                <bdi dir="ltr" className="text-sm font-semibold leading-none text-on-ink-muted">
                  {priceParts.suffix}
                </bdi>
              ) : null}
            </p>
            <p className="mt-2 text-xs text-on-ink-muted">
              {propertyStatusLabel(status, t)}
            </p>
          </div>
          <div className="p-5">
          <p className="text-[13px] font-semibold text-muted">
            {t("Listing published by", "Annonce publiée par", "أُعلن عنه بواسطة", "Anuncio publicado por")}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={agent.name} src={agent.avatar} size={56} />
            <div className="min-w-0">
              <h2 id="agent-card-name" className="truncate text-base font-semibold text-fg">
                {agent.name}
              </h2>
              <p className="text-xs text-muted">{t("Contact via ZKR Estate", "Contact via ZKR Estate", "التواصل عبر ZKR Estate", "Contacto a través de ZKR Estate")}</p>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <a
              href={`mailto:${agent.email}`}
              className="flex min-h-11 items-center gap-2 rounded-sm text-fg underline-offset-4 hover:underline"
            >
              <Mail className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <span className="min-w-0 break-all">{agent.email}</span>
            </a>
            {agent.phone ? (
              <a
                href={`tel:${agent.phone.replace(/\s+/g, "")}`}
                className="flex min-h-11 items-center gap-2 rounded-sm text-fg underline-offset-4 hover:underline"
              >
                <Phone className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <bdi dir="ltr">{agent.phone}</bdi>
              </a>
            ) : null}
          </div>

          <div className="mt-5 space-y-2">
            <Button type="button" className="w-full" onClick={openAppointment}>
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {t("Request a viewing", "Demander une visite", "طلب زيارة", "Solicitar una visita")}
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={openContact}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              {t("Message", "Contacter", "مراسلة", "Contactar")}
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
      {footerVisible ? null : (
      <div className="stack-safe fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line bg-surface px-4 pt-3 lg:hidden">
        <p className="tabular min-w-0 flex-1 font-display text-lg font-semibold leading-tight text-terra-deep dark:text-terra">
          <bdi dir="ltr" className="whitespace-nowrap">{priceParts.amount}</bdi>
          {priceParts.suffix ? (
            <bdi dir="ltr" className="ms-1 text-sm font-semibold text-muted">
              {priceParts.suffix}
            </bdi>
          ) : null}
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
          {t("Request a viewing", "Demander une visite", "طلب زيارة", "Solicitar una visita")}
        </Button>
      </div>
      )}

      <Modal
        open={contactOpen}
        onClose={() => {
          if (!messageSending) setContactOpen(false);
        }}
        title={t("Contact the agent", "Contacter l'agent", "مراسلة الوكيل", "Contactar con el agente")}
        description={propertyTitle}
        size="md"
        initialFocusSelector="textarea"
      >
        <form onSubmit={sendMessage} className="space-y-4" noValidate>
          <Textarea
            label={t("Your message", "Votre message", "رسالتك", "Tu mensaje")}
            placeholder={t("Hello, I would like more information about this property…", "Bonjour, je souhaite avoir plus d'informations sur ce bien…", "مرحبًا، أرغب في الحصول على مزيد من المعلومات حول هذا العقار…", "Hola, me gustaría recibir más información sobre este inmueble…")}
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
              {t("Cancel", "Annuler", "إلغاء", "Cancelar")}
            </Button>
            <Button type="submit" loading={messageSending}>
              {messageSending ? t("Sending…", "Envoi…", "إرسال…", "Enviando…") : t("Send message", "Envoyer le message", "إرسال الرسالة", "Enviar mensaje")}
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
        title={t("Request a viewing", "Demander une visite", "طلب زيارة", "Solicitar una visita")}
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
                {t("Viewing request sent", "Demande de visite envoyée", "تم إرسال طلب الزيارة", "Solicitud de visita enviada")}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {t("The agent will receive your request and can confirm it from their workspace.", "L'agent recevra votre demande et pourra la confirmer depuis son espace.", "سيستلم الوكيل طلبك ويمكنه تأكيده من مساحته.", "El agente recibirá tu solicitud y podrá confirmarla desde su espacio.")}
              </p>
            </div>
            <dl className="space-y-2 rounded-md border border-line bg-subtle p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">{t("Property", "Bien", "العقار", "Inmueble")}</dt>
                <dd className="font-semibold text-fg">{appointmentSuccess.title}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-muted">{t("Requested date", "Date demandée", "التاريخ المطلوب", "Fecha solicitada")}</dt>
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
                {t("Close", "Fermer", "إغلاق", "Cerrar")}
              </Button>
              <ButtonLink href="/dashboard/appointments" onClick={() => setAppointmentOpen(false)}>
                {t("View my appointments", "Voir mes rendez-vous", "عرض مواعيدي", "Ver mis citas")}
              </ButtonLink>
            </div>
          </div>
        ) : (
          <form onSubmit={requestAppointment} className="space-y-4" noValidate>
            <Input
              id="appointment-date"
              label={t("Viewing date and time", "Date et heure de la visite", "تاريخ ووقت الزيارة", "Fecha y hora de la visita")}
              type="datetime-local"
              value={date}
              min={minDateTime || undefined}
              onChange={(event) => setDate(event.target.value)}
              helper={t("Casablanca time. Choose an upcoming slot.", "Heure de Casablanca. Choisissez un créneau à venir.", "بتوقيت الدار البيضاء. اختر موعدًا قادمًا.", "Hora de Casablanca. Elige un horario próximo.")}
              required
            />
            <Textarea
              label={t("Notes (optional)", "Notes (facultatif)", "ملاحظات (اختياري)", "Notas (opcional)")}
              placeholder={t("Specify your availability or your questions…", "Précisez vos disponibilités ou vos questions…", "اذكر أوقات توفرك أو أسئلتك…", "Indica tu disponibilidad o tus preguntas…")}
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
                {t("Cancel", "Annuler", "إلغاء", "Cancelar")}
              </Button>
              <Button type="submit" loading={appointmentSending}>
                {appointmentSending
                  ? t("Sending…", "Envoi…", "إرسال…", "Enviando…")
                  : t("Request a viewing", "Demander une visite", "طلب زيارة", "Solicitar una visita")}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
