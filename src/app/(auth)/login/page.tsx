"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ZelligeStar } from "@/components/ui/section-header";
import { useLocale } from "@/components/providers/locale-provider";
import { loginSchema, LoginInput } from "@/lib/validations";

function LoginForm() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const callbackUrl =
    rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError(null);
    try {
      const res = await signIn("credentials", {
        ...data,
        redirect: false
      });
      if (res?.error === "rate_limited") {
        setError(
          t(
            "Trop de tentatives de connexion. Réessayez dans quelques minutes.",
            "محاولات دخول كثيرة. حاول مرة أخرى بعد بضع دقائق."
          )
        );
        return;
      }
      if (res?.error) {
        setError(
          t(
            "Adresse e-mail ou mot de passe incorrect.",
            "البريد الإلكتروني أو كلمة المرور غير صحيحة."
          )
        );
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError(
        t(
          "Problème de connexion. Vérifiez votre réseau puis réessayez.",
          "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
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
      <Input
        label={t("Mot de passe", "كلمة المرور")}
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        placeholder="••••••••"
        error={
          errors.password
            ? t("Le mot de passe est requis.", "كلمة المرور مطلوبة.")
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
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        {loading
          ? t("Connexion…", "جارٍ تسجيل الدخول…")
          : t("Se connecter", "تسجيل الدخول")}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  const { t } = useLocale();

  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-semibold text-zellige dark:text-zellige-light">
        <ZelligeStar className="h-3.5 w-3.5" />
        {t("Connexion", "تسجيل الدخول")}
      </p>
      <h1 className="mt-2.5 font-display text-[1.5rem] font-medium leading-[1.08] tracking-[-0.015em] text-fg xs:mt-3 xs:text-[1.875rem] sm:text-[2.25rem]">
        {t("Bon retour.", "مرحبًا بعودتك.")}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {t(
          "Connectez-vous pour retrouver votre tableau de bord, vos favoris et vos rendez-vous.",
          "سجّل الدخول للوصول إلى لوحة التحكم ومفضلتك ومواعيدك."
        )}
      </p>

      <div className="mt-6 border-t border-line pt-5">
        <Suspense
          fallback={
            <div className="space-y-4" aria-hidden="true">
              <div className="skeleton h-[70px] w-full" />
              <div className="skeleton h-[70px] w-full" />
              <div className="skeleton h-12 w-full" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>

      <p className="mt-4 border-t border-line pt-3.5 text-center text-[13px] text-muted xs:mt-5 xs:pt-4 xs:text-sm">
        {t("Pas encore de compte ?", "ليس لديك حساب بعد؟")}{" "}
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center font-semibold text-zellige underline underline-offset-4 hover:text-fg dark:text-zellige-light"
        >
          {t("Créer un compte", "إنشاء حساب")}
        </Link>
      </p>
    </div>
  );
}
