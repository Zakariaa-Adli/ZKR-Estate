"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/providers/toast-provider";
import { useLocale } from "@/components/providers/locale-provider";

interface SiteSettings {
  siteName: string;
  supportEmail: string;
  maintenanceMode: boolean;
}

export default function AdminSettingsPage() {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ siteName?: string; supportEmail?: string }>({});

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/admin/settings");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setSettings({
        siteName: data.siteName ?? "ZKR Estate",
        supportEmail: data.supportEmail ?? "",
        maintenanceMode: Boolean(data.maintenanceMode)
      });
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!settings || saving) return;
    setError(null);
    const nextErrors: { siteName?: string; supportEmail?: string } = {};
    if (settings.siteName.trim().length < 2) {
      nextErrors.siteName = t(
        "Le nom du site doit contenir au moins 2 caractères.",
        "يجب أن يحتوي اسم الموقع على حرفين على الأقل."
      );
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(settings.supportEmail.trim())) {
      nextErrors.supportEmail = t(
        "Saisissez une adresse e-mail valide.",
        "أدخل بريدًا إلكترونيًا صحيحًا."
      );
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName: settings.siteName.trim(),
          supportEmail: settings.supportEmail.trim(),
          maintenanceMode: settings.maintenanceMode
        })
      });
      if (!res.ok) {
        setError(
          res.status === 401
            ? t(
                "Votre session n'autorise pas cette action. Reconnectez-vous.",
                "جلستك لا تسمح بهذا الإجراء. أعد تسجيل الدخول."
              )
            : t(
                "L'enregistrement des paramètres a échoué. Réessayez.",
                "تعذّر حفظ الإعدادات. حاول مرة أخرى."
              )
        );
        return;
      }
      showToast(t("Paramètres enregistrés.", "تم حفظ الإعدادات."), "success");
    } catch {
      setError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Administration", "الإدارة")}
        title={t("Paramètres", "الإعدادات")}
        description={t(
          "Configuration générale enregistrée pour la plateforme.",
          "الإعدادات العامة المحفوظة للمنصة."
        )}
      />

      {loading ? (
        <div className="surface-panel max-w-xl space-y-4 p-6" aria-busy="true">
          <span className="sr-only">{t("Chargement des paramètres…", "جارٍ تحميل الإعدادات…")}</span>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : loadError || !settings ? (
        <Alert
          variant="error"
          title={t("Impossible de charger les paramètres.", "تعذّر تحميل الإعدادات.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t("Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.")}
        </Alert>
      ) : (
        <form onSubmit={onSave} className="surface-panel max-w-xl space-y-5 p-5 sm:p-6" noValidate>
          <Input
            label={t("Nom du site", "اسم الموقع")}
            value={settings.siteName}
            onChange={(event) => {
              setSettings({ ...settings, siteName: event.target.value });
              if (fieldErrors.siteName) setFieldErrors((e) => ({ ...e, siteName: undefined }));
            }}
            error={fieldErrors.siteName}
            required
          />
          <Input
            label={t("E-mail de support", "بريد الدعم")}
            type="email"
            inputMode="email"
            value={settings.supportEmail}
            onChange={(event) => {
              setSettings({ ...settings, supportEmail: event.target.value });
              if (fieldErrors.supportEmail) {
                setFieldErrors((e) => ({ ...e, supportEmail: undefined }));
              }
            }}
            error={fieldErrors.supportEmail}
            required
          />

          <div className="flex items-start justify-between gap-4 rounded-md border border-line bg-subtle px-4 py-3">
            <div className="min-w-0">
              <p id="maintenance-label" className="text-sm font-semibold text-fg">
                {t("Mode maintenance", "وضع الصيانة")}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {t(
                  "Le réglage est enregistré, mais aucun écran de maintenance n'est encore appliqué automatiquement aux visiteurs.",
                  "يتم حفظ الإعداد، لكن لا تُطبَّق أي شاشة صيانة تلقائيًا على الزوار بعد."
                )}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.maintenanceMode}
              aria-labelledby="maintenance-label"
              onClick={() =>
                setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-fast ${
                settings.maintenanceMode ? "bg-terra" : "bg-control"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  settings.maintenanceMode
                    ? "translate-x-5 rtl:-translate-x-5"
                    : "translate-x-0.5 rtl:-translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="border-t border-line pt-5">
            <Button type="submit" loading={saving} className="w-full sm:w-auto sm:min-w-44">
              {t("Enregistrer les modifications", "حفظ التعديلات")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
