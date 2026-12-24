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
      header: t("Participants", "المشاركون"),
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
      header: t("Message", "الرسالة"),
      render: (row) => (
        <p className="line-clamp-2 break-words text-sm text-fg">{row.content}</p>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "الإدارة")}
        title={t("Messages", "الرسائل")}
        description={t(
          "Supervision des conversations entre utilisateurs et agents.",
          "الإشراف على المحادثات بين المستخدمين والوكلاء."
        )}
      />

      <Alert variant="info">
        {t(
          "Vue en lecture seule : l'administration ne peut pas envoyer ni supprimer de message depuis cet écran.",
          "عرض للقراءة فقط: لا يمكن للإدارة إرسال أو حذف رسالة من هذه الشاشة."
        )}
      </Alert>

      {!loading && !loadError && messages.length > 0 ? (
        <div className="w-full sm:max-w-xs">
          <Input
            aria-label={t("Rechercher dans les messages", "البحث في الرسائل")}
            placeholder={t("Nom ou contenu…", "الاسم أو المحتوى…")}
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
          title={t("Impossible de charger les messages.", "تعذّر تحميل الرسائل.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t("Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.")}
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={visible}
          keyExtractor={(row) => row.id}
          caption={t("Tous les messages de la plateforme", "جميع رسائل المنصة")}
          emptyMessage={
            messages.length === 0
              ? t("Aucun message pour le moment.", "لا توجد رسائل حاليًا.")
              : t("Aucun message ne correspond à votre recherche.", "لا توجد رسالة تطابق بحثك.")
          }
        />
      )}
    </div>
  );
}
