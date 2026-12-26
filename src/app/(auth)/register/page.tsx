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
        t("Passwords do not match.", "Les mots de passe ne correspondent pas.", "كلمتا المرور غير متطابقتين.", "Las contraseñas no coinciden.")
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
            t("An account already exists with this email address.", "Un compte existe déjà avec cette adresse e-mail.", "يوجد حساب بالفعل بهذا البريد الإلكتروني.", "Ya existe una cuenta con este correo electrónico.")
          );
        } else if (res.status === 429) {
          setError(
            t("Too many registration attempts. Try again in a few minutes.", "Trop de tentatives d'inscription. Réessayez dans quelques minutes.", "محاولات تسجيل كثيرة. حاول مرة أخرى بعد بضع دقائق.", "Demasiados intentos de registro. Inténtalo de nuevo en unos minutos.")
          );
        } else {
          setError(
            t("Registration could not be completed. Check the information entered.", "L'inscription n'a pas pu aboutir. Vérifiez les informations saisies.", "تعذّر إتمام التسجيل. تحقق من المعلومات المُدخلة.", "No se pudo completar el registro. Revisa los datos introducidos.")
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
          t("Account created, but automatic sign-in failed. Sign in manually.", "Compte créé, mais la connexion automatique a échoué. Connectez-vous manuellement.", "تم إنشاء الحساب، لكن تسجيل الدخول التلقائي فشل. سجّل الدخول يدويًا.", "Cuenta creada, pero el inicio de sesión automático falló. Inicia sesión manualmente.")
        );
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        t("Connection problem. Check your network and try again.", "Problème de connexion. Vérifiez votre réseau puis réessayez.", "مشكلة في الاتصال. تحقق من الشبكة ثم حاول مرة أخرى.", "Problema de conexión. Comprueba tu red e inténtalo de nuevo.")
      );
      setLoading(false);
    }
  };

  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-semibold text-zellige dark:text-zellige-light">
        <ZelligeStar className="h-3.5 w-3.5" />
        {t("Create an account", "Créer un compte", "إنشاء حساب", "Crear una cuenta")}
      </p>
      <h1 className="mt-2.5 font-display text-[1.5rem] font-semibold leading-[1.08] tracking-[-0.015em] text-fg xs:mt-3 xs:text-[1.875rem] sm:text-[2.25rem]">
        {t("Create your account.", "Créez votre compte.", "أنشئ حسابك.", "Crea tu cuenta.")}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted xs:text-sm">
        {t("A free account to save your favorites and request viewings.", "Un compte gratuit pour enregistrer vos favoris et demander des visites.", "حساب مجاني لحفظ مفضلتك وطلب الزيارات.", "Una cuenta gratuita para guardar tus favoritos y solicitar visitas.")}
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 space-y-3 border-t border-line pt-4 xs:mt-5 xs:space-y-3.5 xs:pt-5 sm:mt-6 sm:space-y-4"
        noValidate
      >
        <Input
          className="h-11 xs:h-12"
          label={t("Full name", "Nom complet", "الاسم الكامل", "Nombre completo")}
          autoComplete="name"
          placeholder={t("First and last name", "Prénom et nom", "الاسم الشخصي والعائلي", "Nombre y apellidos")}
          error={
            errors.name
              ? t("Name must be at least 2 characters.", "Le nom doit contenir au moins 2 caractères.", "يجب أن يحتوي الاسم على حرفين على الأقل.", "El nombre debe tener al menos 2 caracteres.")
              : undefined
          }
          required
          {...register("name")}
        />
        <Input
          className="h-11 xs:h-12"
          label={t("Email address", "Adresse e-mail", "البريد الإلكتروني", "Correo electrónico")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t("you@example.com", "vous@exemple.ma", "name@example.com", "tu@ejemplo.com")}
          error={
            errors.email
              ? t("Enter a valid email address.", "Saisissez une adresse e-mail valide.", "أدخل بريدًا إلكترونيًا صحيحًا.", "Introduce un correo electrónico válido.")
              : undefined
          }
          required
          {...register("email")}
        />

        <div className="space-y-3 xs:space-y-3.5 sm:space-y-4">
          <Input
            className="h-11 xs:h-12"
            label={t("Password", "Mot de passe", "كلمة المرور", "Contraseña")}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder={t("At least 6 characters", "6 caractères minimum", "6 أحرف على الأقل", "Mínimo 6 caracteres")}
            error={
              errors.password
                ? t("Password must be at least 6 characters.", "Le mot de passe doit contenir au moins 6 caractères.", "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.", "La contraseña debe tener al menos 6 caracteres.")
                : undefined
            }
            required
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword
                    ? t("Hide password", "Masquer le mot de passe", "إخفاء كلمة المرور", "Ocultar contraseña")
                    : t("Show password", "Afficher le mot de passe", "إظهار كلمة المرور", "Mostrar contraseña")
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
            label={t("Confirm password", "Confirmer le mot de passe", "تأكيد كلمة المرور", "Confirmar contraseña")}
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
            ? t("Creating account…", "Création du compte…", "جارٍ إنشاء الحساب…", "Creando cuenta…")
            : t("Create my account", "Créer mon compte", "إنشاء حسابي", "Crear mi cuenta")}
        </Button>
      </form>

      <p className="mt-4 border-t border-line pt-3.5 text-center text-[13px] text-muted xs:mt-5 xs:pt-4 xs:text-sm">
        {t("Already have an account?", "Déjà un compte ?", "لديك حساب بالفعل؟", "¿Ya tienes una cuenta?")}{" "}
        <Link
          href="/login"
          className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-zellige underline underline-offset-4 hover:text-fg dark:text-zellige-light"
        >
          {t("Sign in", "Se connecter", "تسجيل الدخول", "Iniciar sesión")}
        </Link>
      </p>
    </div>
  );
}
