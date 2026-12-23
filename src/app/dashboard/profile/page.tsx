"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/providers/toast-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { isAllowedImageUrl } from "@/lib/images";
import { roleMeta } from "@/lib/labels";
import type { SessionUser } from "@/types";

interface FieldErrors {
  name?: string;
  phone?: string;
  avatar?: string;
}

export default function ProfilePage() {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const sessionRes = await fetch("/api/auth/session");
      const session = sessionRes.ok ? await sessionRes.json().catch(() => null) : null;
      if (!session?.user?.id) throw new Error("No session");
      const profileRes = await fetch(`/api/users/${session.user.id}`);
      if (!profileRes.ok) throw new Error("Profile failed");
      const profile = await profileRes.json();
      setUser(session.user as SessionUser);
      setName(profile.name ?? "");
      setPhone(profile.phone ?? "");
      setAvatar(profile.avatar ?? "");
      setEmail(profile.email ?? session.user.email ?? "");
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = t(
        "Le nom doit contenir au moins 2 caractères.",
        "يجب أن يحتوي الاسم على حرفين على الأقل."
      );
    }
    if (phone.trim().length > 30) {
      next.phone = t(
        "Le numéro de téléphone ne doit pas dépasser 30 caractères.",
        "يجب ألا يتجاوز رقم الهاتف 30 حرفًا."
      );
    }
    if (avatar.trim() && !isAllowedImageUrl(avatar)) {
      next.avatar = t(
        "Utilisez un chemin local (/…) ou une URL https://images.unsplash.com.",
        "استخدم مسارًا محليًا (/…) أو رابط https://images.unsplash.com."
      );
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || saving) return;
    setSaved(false);
    setSubmitError(null);
    if (!validate()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          avatar: avatar.trim()
        })
      });
      if (!res.ok) {
        setSubmitError(
          res.status === 400
            ? t(
                "Certaines informations sont invalides. Vérifiez les champs puis réessayez.",
                "بعض المعلومات غير صالحة. تحقق من الحقول ثم حاول مرة أخرى."
              )
            : t(
                "L'enregistrement a échoué. Réessayez dans quelques instants.",
                "تعذّر الحفظ. أعد المحاولة بعد قليل."
              )
        );
        return;
      }
      const updated = await res.json().catch(() => null);
      if (updated?.name) {
        setUser((current) =>
          current
            ? { ...current, name: updated.name, avatar: updated.avatar ?? current.avatar }
            : current
        );
      }
      setSaved(true);
      showToast(t("Profil mis à jour.", "تم تحديث الملف الشخصي."), "success");
    } catch {
      setSubmitError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const previewSrc = avatar.trim() && isAllowedImageUrl(avatar) ? avatar.trim() : null;
  const role = user ? roleMeta(user.role) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Mon espace", "مساحتي")}
        title={t("Mon profil", "ملفي الشخصي")}
        description={t(
          "Gérez les informations affichées sur votre compte.",
          "أدر المعلومات المعروضة في حسابك."
        )}
      />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]" aria-busy="true">
          <span className="sr-only">{t("Chargement du profil…", "جارٍ تحميل الملف الشخصي…")}</span>
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : loadError || !user ? (
        <Alert
          variant="error"
          title={t("Impossible de charger votre profil.", "تعذّر تحميل ملفك الشخصي.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t(
            "Vérifiez votre connexion, ou reconnectez-vous si le problème persiste.",
            "تحقق من اتصالك، أو أعد تسجيل الدخول إذا استمرت المشكلة."
          )}
        </Alert>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <section aria-label={t("Aperçu du profil", "معاينة الملف الشخصي")} className="surface-panel p-5">
            <div className="flex flex-col items-center text-center">
              <Avatar name={name || user.name} src={previewSrc} size={80} />
              <p className="mt-3 text-lg font-semibold text-fg">{name || user.name}</p>
              <p className="mt-0.5 max-w-full break-all text-sm text-muted">{email}</p>
              {role ? (
                <div className="mt-2">
                  <Badge tone={role.tone}>{t(role.fr, role.ar)}</Badge>
                </div>
              ) : null}
            </div>
            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
              {t(
                "Votre adresse e-mail sert à vous connecter et ne peut pas être modifiée ici.",
                "بريدك الإلكتروني يُستخدم لتسجيل الدخول ولا يمكن تعديله هنا."
              )}
            </p>
          </section>

          <section aria-label={t("Informations du compte", "معلومات الحساب")} className="surface-panel p-5 sm:p-6">
            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              <Input
                label={t("Nom complet", "الاسم الكامل")}
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
                  if (saved) setSaved(false);
                }}
                error={errors.name}
                helper={t("Affiché sur vos annonces et dans la messagerie.", "يظهر في إعلاناتك وفي الرسائل.")}
                required
              />
              <Input
                label={t("Téléphone", "الهاتف")}
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+212 6 00 00 00 00"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
                  if (saved) setSaved(false);
                }}
                error={errors.phone}
                helper={t(
                  "Visible par les utilisateurs lorsque vous êtes agent (facultatif).",
                  "يظهر للمستخدمين عندما تكون وكيلًا (اختياري)."
                )}
              />
              <Input
                label={t("Adresse e-mail", "البريد الإلكتروني")}
                type="email"
                value={email}
                disabled
                readOnly
                helper={t("Non modifiable depuis cette page.", "غير قابل للتعديل من هذه الصفحة.")}
              />
              <div>
                <Input
                  label={t("URL de l'avatar (facultatif)", "رابط الصورة الشخصية (اختياري)")}
                  placeholder="https://images.unsplash.com/…"
                  value={avatar}
                  onChange={(event) => {
                    setAvatar(event.target.value);
                    if (errors.avatar) setErrors((e) => ({ ...e, avatar: undefined }));
                    if (saved) setSaved(false);
                  }}
                  error={errors.avatar}
                  helper={t(
                    "Chemin local (/…) ou URL https://images.unsplash.com uniquement.",
                    "مسار محلي (/…) أو رابط https://images.unsplash.com فقط."
                  )}
                />
              </div>

              {submitError ? <Alert variant="error">{submitError}</Alert> : null}
              {saved ? (
                <Alert variant="success">
                  {t(
                    "Profil enregistré. Si votre nom ou votre photo ne s'affiche pas encore dans l'en-tête, reconnectez-vous pour actualiser la session.",
                    "تم حفظ الملف الشخصي. إذا لم يظهر اسمك أو صورتك بعد في الأعلى، أعد تسجيل الدخول لتحديث الجلسة."
                  )}
                </Alert>
              ) : null}

              <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
                <Button type="submit" loading={saving} className="sm:min-w-44">
                  {t("Enregistrer les modifications", "حفظ التعديلات")}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
