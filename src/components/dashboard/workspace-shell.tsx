"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  BarChart3,
  Building2,
  CalendarDays,
  Heart,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserCog,
  UserRound,
  Users,
  X
} from "lucide-react";
import { signOut } from "next-auth/react";
import { BrandLogo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useDialogBehavior } from "@/components/ui/use-dialog";
import { useLocale } from "@/components/providers/locale-provider";
import { roleLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface WorkspaceShellProps {
  user: SessionUser;
  children: React.ReactNode;
}

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
};

export function WorkspaceShell({ user, children }: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(mobileOpen, () => setMobileOpen(false), drawerRef, '[data-drawer-close="true"]');

  const isAdmin = user.role === "ADMIN";
  const isAgent = user.role === "AGENT" || isAdmin;

  const mainLinks: NavItem[] = [
    { href: "/dashboard", label: t("Overview", "Vue d'ensemble", "نظرة عامة", "Vista general"), icon: LayoutDashboard },
    ...(isAgent
      ? [{ href: "/dashboard/properties", label: t("My properties", "Mes biens", "عقاراتي", "Mis inmuebles"), icon: Building2 }]
      : []),
    { href: "/dashboard/favorites", label: t("Favorites", "Favoris", "المفضلة", "Favoritos"), icon: Heart },
    { href: "/dashboard/appointments", label: t("Appointments", "Rendez-vous", "المواعيد", "Citas"), icon: CalendarDays },
    { href: "/dashboard/messages", label: t("Messages", "Messages", "الرسائل", "Mensajes"), icon: MessageSquare },
    { href: "/dashboard/profile", label: t("Profile", "Profil", "الملف الشخصي", "Perfil"), icon: UserRound }
  ];

  const adminLinks: NavItem[] = [
    { href: "/admin", label: t("Overview", "Vue d'ensemble", "نظرة عامة", "Vista general"), icon: LayoutDashboard },
    { href: "/admin/users", label: t("Users", "Utilisateurs", "المستخدمون", "Usuarios"), icon: Users },
    { href: "/admin/properties", label: t("Properties", "Biens", "العقارات", "Inmuebles"), icon: Building2 },
    { href: "/admin/appointments", label: t("Appointments", "Rendez-vous", "المواعيد", "Citas"), icon: CalendarDays },
    { href: "/admin/agents", label: t("Agents", "Agents", "الوكلاء", "Agentes"), icon: UserCog },
    { href: "/admin/messages", label: t("Messages", "Messages", "الرسائل", "Mensajes"), icon: MessageSquare },
    { href: "/admin/analytics", label: t("Analytics", "Analytique", "التحليلات", "Analítica"), icon: BarChart3 },
    { href: "/admin/help", label: t("Help", "Aide", "المساعدة", "Ayuda"), icon: LifeBuoy },
    { href: "/admin/settings", label: t("Settings", "Paramètres", "الإعدادات", "Ajustes"), icon: Settings }
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard" || href === "/admin") return pathname === href;
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await signOut({ redirect: false });
    router.push("/login");
    router.refresh();
  };

  const renderNav = (onNavigate?: () => void, expanded = false) => {
    const showText = expanded ? "inline" : "hidden lg:inline";
    const showBlock = expanded ? "block" : "hidden lg:block";
    const alignRow = expanded ? "justify-start" : "justify-center lg:justify-start";
    const linkLabel = (label: string) => (expanded ? undefined : label);

    return (
    <>
      <nav
        aria-label={t("Workspace navigation", "Navigation de l'espace", "تنقل المساحة", "Navegación del espacio")}
        className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
      >
        <div>
          <p className={cn("mb-1.5 px-3 text-xs font-semibold text-on-ink-muted", showBlock)}>
            {t("My workspace", "Mon espace", "مساحتي", "Mi espacio")}
          </p>
          <ul className="space-y-0.5">
            {mainLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onNavigate}
                  title={link.label}
                  aria-label={linkLabel(link.label)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm transition-colors duration-fast",
                    alignRow,
                    isActive(link.href)
                      ? "relative bg-white/10 font-semibold text-on-ink before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-terra"
                      : "text-on-ink-muted hover:bg-white/5 hover:text-on-ink"
                  )}
                >
                  <link.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className={showText}>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {isAdmin ? (
          <div>
            <p className={cn("mb-1.5 px-3 text-xs font-semibold text-on-ink-muted", showBlock)}>
              {t("Administration", "Administration", "الإدارة", "Administración")}
            </p>
            <div className={cn("mx-3 mb-2 h-px bg-white/10", showBlock)} aria-hidden="true" />
            <ul className="space-y-0.5">
              {adminLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onNavigate}
                    title={link.label}
                    aria-label={linkLabel(link.label)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm transition-colors duration-fast",
                      alignRow,
                      isActive(link.href)
                        ? "bg-white/10 font-semibold text-on-ink"
                        : "text-on-ink-muted hover:bg-white/5 hover:text-on-ink"
                    )}
                  >
                    <link.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span className={showText}>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </nav>

      <div className="border-t border-white/10 px-3 py-3">
        <div className="flex items-center gap-3 rounded-sm px-1 py-1.5 lg:px-2">
          <Avatar
            name={user.name}
            src={user.avatar}
            size={34}
            className="bg-white/15 text-on-ink"
          />
          <div className={cn("min-w-0 flex-1", showBlock)}>
            <p className="truncate text-sm font-semibold text-on-ink">{user.name}</p>
            <p className="truncate text-xs text-on-ink-muted">{roleLabel(user.role, t)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title={t("Sign out", "Se déconnecter", "تسجيل الخروج", "Cerrar sesión")}
          className={cn(
            "mt-1 flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-sm text-on-ink-muted transition-colors duration-fast hover:bg-white/5 hover:text-on-ink",
            alignRow
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className={showText}>{t("Sign out", "Se déconnecter", "تسجيل الخروج", "Cerrar sesión")}</span>
          {expanded ? null : (
            <span className="sr-only lg:hidden">{t("Sign out", "Se déconnecter", "تسجيل الخروج", "Cerrar sesión")}</span>
          )}
        </button>
      </div>
    </>
    );
  };

  return (
    <div className="flex min-h-dvh bg-page">
      <a href="#main" className="skip-link">
        {t("Skip to content", "Aller au contenu", "تخطَّ إلى المحتوى", "Saltar al contenido")}
      </a>

      <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col bg-ink-atl text-on-ink md:flex md:w-[76px] lg:w-[248px]">
        <div className="flex h-16 items-center justify-center border-b border-white/10 px-3 lg:justify-start lg:px-5">
          <span className="lg:hidden">
            <BrandLogo href="/" label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")} size={34} />
          </span>
          <span className="hidden lg:inline-flex">
            <BrandLogo href="/" label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")} size={34} />
          </span>
        </div>
        {renderNav()}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-[rgba(11,20,24,0.6)]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("Navigation menu", "Menu de navigation", "قائمة التنقل", "Menú de navegación")}
            tabIndex={-1}
            className="absolute inset-y-0 start-0 flex w-[min(300px,86vw)] flex-col bg-ink-atl text-on-ink shadow-md"
          >
            <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-4">
              <BrandLogo href="/" label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")} size={34} />
              <button
                type="button"
                data-drawer-close="true"
                onClick={() => setMobileOpen(false)}
                aria-label={t("Close menu", "Fermer le menu", "إغلاق القائمة", "Cerrar menú")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink-muted hover:bg-white/10 hover:text-on-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderNav(() => setMobileOpen(false), true)}
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-1 border-b border-line bg-page px-2 sm:gap-2 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={t("Open menu", "Ouvrir le menu", "فتح القائمة", "Abrir menú")}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-fg hover:bg-subtle md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="shrink-0 md:hidden">
            <BrandLogo
              href="/"
              tone="light"
              label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")}
              size={30}
              textClassName="hidden"
            />
          </span>

          <div className="ms-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2.5 text-sm font-medium text-muted hover:bg-subtle hover:text-fg"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("Back to site", "Retour au site", "العودة إلى الموقع", "Volver al sitio")}</span>
              <span className="sr-only sm:hidden">{t("Back to site", "Retour au site", "العودة إلى الموقع", "Volver al sitio")}</span>
            </Link>
            <LanguageSwitch />
            <ThemeToggle />
            <Link
              href="/dashboard/profile"
              aria-label={t("My profile", "Mon profil", "ملفي الشخصي", "Mi perfil")}
              className="ms-1 inline-flex h-11 w-11 items-center justify-center rounded-full"
            >
              <Avatar name={user.name} src={user.avatar} size={32} />
            </Link>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
