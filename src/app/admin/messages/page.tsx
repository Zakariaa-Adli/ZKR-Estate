"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";
import { formatDate } from "@/lib/utils";

interface MessageRow {
  id: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string };
  receiver: { id: string; name: string };
}

export default function AdminMessagesPage() {
  const { locale, t } = useLocale();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/messages?scope=all");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return messages;
    return messages.filter(
      (message) =>
        message.sender.name.toLowerCase().includes(query) ||
        message.receiver.name.toLowerCase().includes(query) ||
        message.content.toLowerCase().includes(query)
    );
  }, [messages, search]);

  const columns: Column<MessageRow>[] = [
    {
      key: "participants",
      header: t("Participants", "Participants", "المشاركون", "Participantes"),
      render: (row) => (
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-fg">
            {row.sender.name} <span className="font-normal text-muted">→</span>{" "}
            {row.receiver.name}
          </p>
          <time
            dateTime={new Date(row.createdAt).toISOString()}
            className="mt-0.5 block text-xs text-muted"
          >
            {formatDate(row.createdAt, locale, true)}
          </time>
        </div>
      )
    },
    {
      key: "content",
      header: t("Message", "Message", "الرسالة", "Mensaje"),
      render: (row) => (
        <p className="line-clamp-2 break-words text-sm text-fg">{row.content}</p>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "Administration", "الإدارة", "Administración")}
        title={t("Messages", "Messages", "الرسائل", "Mensajes")}
        description={t("Oversee conversations between users and agents.", "Supervision des conversations entre utilisateurs et agents.", "الإشراف على المحادثات بين المستخدمين والوكلاء.", "Supervisa las conversaciones entre usuarios y agentes.")}
      />

      <Alert variant="info">
        {t("Read-only view: administrators cannot send or delete messages from this screen.", "Vue en lecture seule : l'administration ne peut pas envoyer ni supprimer de message depuis cet écran.", "عرض للقراءة فقط: لا يمكن للإدارة إرسال أو حذف رسالة من هذه الشاشة.", "Vista de solo lectura: la administración no puede enviar ni eliminar mensajes desde esta pantalla.")}
      </Alert>

      {!loading && !loadError && messages.length > 0 ? (
        <div className="w-full sm:max-w-xs">
          <Input
            aria-label={t("Search messages", "Rechercher dans les messages", "البحث في الرسائل", "Buscar en los mensajes")}
            placeholder={t("Name or content…", "Nom ou contenu…", "الاسم أو المحتوى…", "Nombre o contenido…")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      ) : null}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Could not load messages.", "Impossible de charger les messages.", "تعذّر تحميل الرسائل.", "No se pudieron cargar los mensajes.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </Button>
          }
        >
          {t("Check your connection and try again.", "Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.", "Comprueba tu conexión e inténtalo de nuevo.")}
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={visible}
          keyExtractor={(row) => row.id}
          caption={t("All platform messages", "Tous les messages de la plateforme", "جميع رسائل المنصة", "Todos los mensajes de la plataforma")}
          emptyMessage={
            messages.length === 0
              ? t("No messages yet.", "Aucun message pour le moment.", "لا توجد رسائل حاليًا.", "Aún no hay mensajes.")
              : t("No message matches your search.", "Aucun message ne correspond à votre recherche.", "لا توجد رسالة تطابق بحثك.", "Ningún mensaje coincide con tu búsqueda.")
          }
        />
      )}
    </div>
  );
}
