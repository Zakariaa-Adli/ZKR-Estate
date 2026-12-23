"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ZelligeStar } from "@/components/ui/section-header";
import { useLocale } from "@/components/providers/locale-provider";
import { registerSchema, RegisterInput } from "@/lib/validations";

export default function RegisterPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterInput) => {
    if (data.password !== confirmPassword) {
      setConfirmError(
        t("Les mots de passe ne correspondent pas.", "كلمتا المرور غير متطابقتين.")
      );
      document.getElementById("confirm-password")?.focus();
      return;
    }
    setConfirmError(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) {
          setError(
            t(
              "Un compte existe déjà avec cette adresse e-mail.",
              "يوجد حساب بالفعل بهذا البريد الإلكتروني."
            )
          );
        } else if (res.status === 429) {
          setError(
            t(
              "Trop de tentatives d'inscription. Réessayez dans quelques minutes.",
              "محاولات تسجيل كثيرة. حاول مرة أخرى بعد بضع دقائق."
            )
          );
        } else {
          setError(
            t(
              "L'inscription n'a pas pu aboutir. Vérifiez les informations saisies.",
              "تعذّر إتمام التسجيل. تحقق من المعلومات المُدخلة."
            )
          );
        }
        setLoading(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false
      });
      setLoading(false);
      if (signInRes?.error) {
        setError(
          t(
            "Compte créé, mais la connexion automatique a échoué. Connectez-vous manuellement.",
            "تم إنشاء الحساب، لكن تسجيل الدخول التلقائي فشل. سجّل الدخول يدويًا."
          )
        );
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-semibold text-zellige dark:text-zellige-light">
        <ZelligeStar className="h-3.5 w-3.5" />
        {t("Créer un compte", "إنشاء حساب")}
      </p>
      <h1 className="mt-2.5 font-display text-[1.5rem] font-medium leading-[1.08] tracking-[-0.015em] text-fg xs:mt-3 xs:text-[1.875rem] sm:text-[2.25rem]">
        {t("Créez votre compte.", "أنشئ حسابك.")}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted xs:text-sm">
        {t(
          "Un compte gratuit pour enregistrer vos favoris et demander des visites.",
          "حساب مجاني لحفظ مفضلتك وطلب الزيارات."
        )}
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 space-y-3 border-t border-line pt-4 xs:mt-5 xs:space-y-3.5 xs:pt-5 sm:mt-6 sm:space-y-4"
        noValidate
      >
        <Input
          className="h-11 xs:h-12"
          label={t("Nom complet", "الاسم الكامل")}
          autoComplete="name"
          placeholder={t("Prénom et nom", "الاسم الشخصي والعائلي")}
          error={
            errors.name
              ? t("Le nom doit contenir au moins 2 caractères.", "يجب أن يحتوي الاسم على حرفين على الأقل.")
              : undefined
          }
          required
          {...register("name")}
        />
        <Input
          className="h-11 xs:h-12"
          label={t("Adresse e-mail", "البريد الإلكتروني")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="vous@exemple.ma"
          error={
            errors.email
              ? t("Saisissez une adresse e-mail valide.", "أدخل بريدًا إلكترونيًا صحيحًا.")
              : undefined
          }
          required
          {...register("email")}
        />

        <div className="space-y-3 xs:space-y-3.5 sm:space-y-4">
          <Input
            className="h-11 xs:h-12"
            label={t("Mot de passe", "كلمة المرور")}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder={t("6 caractères minimum", "6 أحرف على الأقل")}
            error={
              errors.password
                ? t("Le mot de passe doit contenir au moins 6 caractères.", "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.")
                : undefined
            }
            required
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword
                    ? t("Masquer le mot de passe", "إخفاء كلمة المرور")
                    : t("Afficher le mot de passe", "إظهار كلمة المرور")
                }
                aria-pressed={showPassword}
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted transition-colors duration-fast hover:bg-subtle hover:text-fg"
              >
                {showPassword ? (
                  <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>
            }
            {...register("password")}
          />
          <Input
            id="confirm-password"
            className="h-11 xs:h-12"
            label={t("Confirmer le mot de passe", "تأكيد كلمة المرور")}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              if (confirmError) setConfirmError(null);
            }}
            error={confirmError ?? undefined}
            required
          />
        </div>

        {error ? <Alert variant="error">{error}</Alert> : null}
        <Button type="submit" className="w-full" size="lg" loading={loading}>
          {loading
            ? t("Création du compte…", "جارٍ إنشاء الحساب…")
            : t("Créer mon compte", "إنشاء حسابي")}
        </Button>
      </form>

      <p className="mt-4 border-t border-line pt-3.5 text-center text-[13px] text-muted xs:mt-5 xs:pt-4 xs:text-sm">
        {t("Déjà un compte ?", "لديك حساب بالفعل؟")}{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-semibold text-zellige underline underline-offset-4 hover:text-fg dark:text-zellige-light"
        >
          {t("Se connecter", "تسجيل الدخول")}
        </Link>
      </p>
    </div>
  );
}
