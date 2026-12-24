"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Alert } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/components/providers/locale-provider";
import { formatDate, cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string; avatar: string | null };
  receiver: { id: string; name: string; avatar: string | null };
}

interface Conversation {
  partner: { id: string; name: string; avatar: string | null };
  last: Message;
  count: number;
}

export default function MessagesPage() {
  const { locale, t } = useLocale();
  const [messages, setMessages] = useState<Message[]>([]);
  const [me, setMe] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const [msgsRes, sessionRes] = await Promise.all([
        fetch("/api/messages"),
        fetch("/api/auth/session")
      ]);
      if (!msgsRes.ok) throw new Error("Request failed");
      const msgs = await msgsRes.json();
      const session = sessionRes.ok ? await sessionRes.json().catch(() => null) : null;
      setMessages(Array.isArray(msgs) ? msgs : []);
      if (session?.user) setMe(session.user as SessionUser);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await load();
      if (!cancelled) {
        setLoading(false);
        loadedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const conversations = useMemo<Conversation[]>(() => {
    if (!me) return [];
    const map = new Map<string, Conversation>();
    messages.forEach((message) => {
      const mine = message.sender.id === me.id;
      const partner = mine ? message.receiver : message.sender;
      const existing = map.get(partner.id);
      if (!existing) {
        map.set(partner.id, { partner, last: message, count: 1 });
      } else {
        existing.count += 1;
        if (new Date(message.createdAt) > new Date(existing.last.createdAt)) {
          existing.last = message;
        }
      }
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.last.createdAt).getTime() - new Date(a.last.createdAt).getTime()
    );
  }, [messages, me]);

  const activeConversation = conversations.find((c) => c.partner.id === selected) ?? null;
  const thread = useMemo(() => {
    if (!selected || !me) return [];
    return messages
      .filter(
        (message) =>
          (message.sender.id === selected && message.receiver.id === me.id) ||
          (message.receiver.id === selected && message.sender.id === me.id)
      )
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [messages, selected, me]);

  useEffect(() => {
    if (selected && loadedRef.current) {
      threadEndRef.current?.scrollIntoView({ block: "end" });
    }
  }, [thread.length, selected]);

  const sendMessage = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!selected || !me || sending) return;
    const content = draft.trim();
    if (!content) {
      setSendError(t("Write a message before sending.", "Écrivez un message avant l'envoi.", "اكتب رسالة قبل الإرسال.", "Escribe un mensaje antes de enviar."));
      return;
    }
    setSendError(null);
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, receiverId: selected })
      });
      if (!res.ok) {
        setSendError(
          res.status === 429
            ? t("Too many messages sent. Wait a moment before trying again.", "Trop de messages envoyés. Patientez un instant avant de réessayer.", "أرسلت رسائل كثيرة. انتظر قليلًا قبل المحاولة مرة أخرى.", "Demasiados mensajes enviados. Espera un momento antes de intentarlo de nuevo.")
            : t("The message could not be sent. Try again.", "Le message n'a pas pu être envoyé. Réessayez.", "تعذّر إرسال الرسالة. حاول مرة أخرى.", "No se pudo enviar el mensaje. Inténtalo de nuevo.")
        );
        return;
      }
      const created = (await res.json().catch(() => null)) as Message | null;
      if (created?.id) {
        setMessages((current) => [created, ...current]);
      } else {
        await load();
      }
      setDraft("");
    } catch {
      setSendError(
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo.")
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("My workspace", "Mon espace", "مساحتي", "Mi espacio")}
        title={t("Messages", "Messages", "الرسائل", "Mensajes")}
        description={t("Your conversations with agents and users.", "Vos échanges avec les agents et les utilisateurs.", "مراسلاتك مع الوكلاء والمستخدمين.", "Tus conversaciones con agentes y usuarios.")}
      />

      {loading ? (
        <div className="surface-panel space-y-3 p-5" aria-busy="true">
          <span className="sr-only">{t("Loading messages…", "Chargement des messages…", "جارٍ تحميل الرسائل…", "Cargando mensajes…")}</span>
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Could not load your messages.", "Impossible de charger vos messages.", "تعذّر تحميل رسائلك.", "No se pudieron cargar tus mensajes.")}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoading(true);
                void load().finally(() => setLoading(false));
              }}
            >
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </Button>
          }
        >
          {t("Check your connection and try again.", "Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.", "Comprueba tu conexión e inténtalo de nuevo.")}
        </Alert>
      ) : conversations.length === 0 ? (
        <Empty
          icon={<MessageSquare className="h-6 w-6" />}
          title={t("No messages yet", "Aucun message pour le moment", "لا توجد رسائل حاليًا", "Aún no hay mensajes")}
          description={t("Contact an agent from a property page to start a conversation.", "Contactez un agent depuis la page d'un bien pour démarrer une conversation.", "راسل وكيلًا من صفحة أي عقار لبدء محادثة.", "Contacta con un agente desde la página de un inmueble para iniciar una conversación.")}
          action={
            <ButtonLink href="/properties">
              {t("Browse properties", "Parcourir les biens", "تصفح العقارات", "Explorar inmuebles")}
            </ButtonLink>
          }
        />
      ) : (
        <div className="surface-panel grid min-h-[520px] overflow-hidden md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]">
          <div
            className={cn(
              "border-line md:block md:border-e",
              selected ? "hidden" : "block"
            )}
          >
            <h2 className="border-b border-line bg-subtle px-4 py-3 text-xs font-semibold text-muted">
              {t("Conversations", "Conversations", "المحادثات", "Conversaciones")}{" "}
              <span className="tabular">({conversations.length})</span>
            </h2>
            <ul className="max-h-[560px] overflow-y-auto">
              {conversations.map((conversation) => {
                const active = selected === conversation.partner.id;
                return (
                  <li key={conversation.partner.id} className="border-b border-line last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(conversation.partner.id);
                        setSendError(null);
                      }}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-fast",
                        active ? "bg-zellige-subtle" : "hover:bg-subtle"
                      )}
                    >
                      <Avatar
                        name={conversation.partner.name}
                        src={conversation.partner.avatar}
                        size={38}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-fg">
                            {conversation.partner.name}
                          </span>
                          <time
                            dateTime={new Date(conversation.last.createdAt).toISOString()}
                            className="shrink-0 text-[11px] text-muted"
                          >
                            {formatDate(conversation.last.createdAt, locale, false)}
                          </time>
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-muted">
                          {conversation.last.sender.id === me?.id
                            ? `${t("You", "Vous", "أنت", "Tú")} : `
                            : ""}
                          {conversation.last.content}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            className={cn(
              "flex min-h-[420px] flex-col md:flex",
              selected ? "flex" : "hidden"
            )}
          >
            {selected && activeConversation ? (
              <>
                <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label={t("Back to conversations", "Retour aux conversations", "العودة إلى المحادثات", "Volver a las conversaciones")}
                    className="-ms-1 inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                  <Avatar
                    name={activeConversation.partner.name}
                    src={activeConversation.partner.avatar}
                    size={36}
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-fg">
                      {activeConversation.partner.name}
                    </h2>
                    <p className="text-xs text-muted">
                      {t("Conversation", "Conversation", "محادثة", "Conversación")}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-page px-4 py-4" aria-live="polite">
                  {thread.map((message) => {
                    const mine = message.sender.id === me?.id;
                    return (
                      <div
                        key={message.id}
                        className={cn("flex", mine ? "justify-end" : "justify-start")}
                      >
                        <div
                          className={cn(
                            "max-w-[85%] rounded-md px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[75%]",
                            mine
                              ? "bg-ink-atl text-on-ink"
                              : "border border-line bg-surface text-fg"
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.content}</p>
                          <time
                            dateTime={new Date(message.createdAt).toISOString()}
                            className={cn(
                              "mt-1.5 block text-[11px]",
                              mine ? "text-on-ink-muted" : "text-muted"
                            )}
                          >
                            {formatDate(message.createdAt, locale, true)}
                          </time>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={threadEndRef} />
                </div>

                <form
                  onSubmit={sendMessage}
                  className="border-t border-line bg-surface p-3"
                >
                  {sendError ? (
                    <div className="mb-2">
                      <Alert variant="error">{sendError}</Alert>
                    </div>
                  ) : null}
                  <Textarea
                    aria-label={t("Your message", "Votre message", "رسالتك", "Tu mensaje")}
                    placeholder={t("Write a message…", "Écrire un message…", "اكتب رسالة…", "Escribe un mensaje…")}
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      if (sendError) setSendError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        void sendMessage();
                      }
                    }}
                    maxLength={2000}
                    rows={2}
                    className="min-h-[48px] resize-none"
                  />
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="tabular text-xs text-muted">
                      {t("Enter to send · Shift+Enter for a new line", "Entrée pour envoyer · Maj+Entrée pour une nouvelle ligne", "Enter للإرسال · Shift+Enter لسطر جديد", "Enter para enviar · Mayús+Enter para una nueva línea")}{" "}
                      <span className="hidden sm:inline">
                        ({draft.length}/2000)
                      </span>
                    </p>
                    <Button type="submit" loading={sending} disabled={!draft.trim()}>
                      <Send className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      {t("Send", "Envoyer", "إرسال", "Enviar")}
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="hidden flex-1 flex-col items-center justify-center gap-2 p-8 text-center md:flex">
                <MessageSquare className="h-7 w-7 text-muted" aria-hidden="true" />
                <p className="text-sm font-medium text-fg">
                  {t("Select a conversation", "Sélectionnez une conversation", "اختر محادثة", "Selecciona una conversación")}
                </p>
                <p className="max-w-xs text-xs leading-relaxed text-muted">
                  {t("Choose a contact from the list to read and continue the conversation.", "Choisissez un contact dans la liste pour lire et poursuivre l'échange.", "اختر جهة اتصال من القائمة لقراءة المحادثة ومتابعتها.", "Elige un contacto de la lista para leer y continuar la conversación.")}
                </p>
                <Link href="/properties" className="mt-2 text-xs font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light">
                  {t("Browse properties", "Parcourir les biens", "تصفح العقارات", "Explorar inmuebles")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
