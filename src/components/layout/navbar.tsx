"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User as UserIcon,
  X
} from "lucide-react";
import { signOut } from "next-auth/react";
import { BrandLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { useLocale } from "@/components/providers/locale-provider";
import { useDialogBehavior } from "@/components/ui/use-dialog";
import { roleLabel } from "@/lib/labels";
import { getInitials } from "@/lib/utils";
import type { SessionUser } from "@/types";

interface NavbarProps {
  user: SessionUser | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, dir } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const profileRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(mobileOpen, () => setMobileOpen(false), drawerRef, '[data-drawer-close="true"]');
  useDialogBehavior(searchOpen, () => setSearchOpen(false), searchRef, "#site-search-input");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    const onClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const closeAll = () => {
    setMobileOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
  };

  const focusProfileItem = (mode: "first" | "last") => {
    const items = profileMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    if (!items || items.length === 0) return;
    const target = mode === "first" ? items[0] : items[items.length - 1];
    target?.focus();
  };

  const openProfileMenu = (focus: "first" | "last" | null) => {
    setProfileOpen(true);
    if (focus) {
      window.setTimeout(() => focusProfileItem(focus), 0);
    }
  };

  const onProfileKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setProfileOpen(false);
      profileTriggerRef.current?.focus();
      return;
    }
    if (event.key === "Tab") {
      setProfileOpen(false);
      return;
    }
    const items = Array.from(
      profileMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  const handleLogout = async () => {
    closeAll();
    await signOut({ redirect: false });
    router.push("/login");
    router.refresh();
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = searchQuery.trim();
    setSearchOpen(false);
    router.push(query ? `/properties?q=${encodeURIComponent(query)}` : "/properties");
  };

  const navLinks = [
    { href: "/", label: t("Home", "Accueil", "الرئيسية", "Inicio") },
    { href: "/properties", label: t("Properties", "Biens", "العقارات", "Inmuebles") },
    { href: "/properties?status=FOR_SALE", label: t("Buy", "Acheter", "شراء", "Comprar") },
    { href: "/properties?status=FOR_RENT", label: t("Rent", "Louer", "كراء", "Alquilar") }
  ];

  const accountLinks = [
    { href: "/dashboard", label: t("Dashboard", "Tableau de bord", "لوحة التحكم", "Panel"), icon: LayoutDashboard },
    { href: "/dashboard/profile", label: t("Profile", "Profil", "الملف الشخصي", "Perfil"), icon: UserIcon },
    { href: "/dashboard/favorites", label: t("Favorites", "Favoris", "المفضلة", "Favoritos"), icon: Heart }
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    const [path, query] = href.split("?");
    if (pathname !== path && !pathname.startsWith(`${path}/`)) return false;
    const status = searchParams.get("status");
    if (query) return pathname === path && `status=${status ?? ""}` === query;
    if (path === "/properties") {
      return !(
        pathname === "/properties" &&
        (status === "FOR_SALE" || status === "FOR_RENT")
      );
    }
    return true;
  };

  return (
    <>
      <header className="sticky top-0 z-20 w-full border-b border-white/10 bg-ink-atl text-on-ink">
        <div className="container-app flex h-16 items-center gap-3 md:h-[68px] lg:h-[72px] lg:gap-6">
          <BrandLogo href="/" label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")} />

          <nav
            aria-label={t("Main navigation", "Navigation principale", "التنقل الرئيسي", "Navegación principal")}
            className="hidden items-center gap-1 lg:flex"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "relative inline-flex h-[72px] items-center px-3 text-sm font-semibold text-on-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-terra"
                      : "inline-flex h-[72px] items-center px-3 text-sm font-medium text-on-ink-muted transition-colors duration-fast hover:text-on-ink"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="ms-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={`${t("Search", "Rechercher", "بحث", "Buscar")} — ${t("Search for a property", "Rechercher un bien", "البحث عن عقار", "Buscar un inmueble")}`}
              className="hidden h-11 items-center gap-2 rounded-sm border border-white/20 px-3 text-sm text-on-ink-muted transition-colors duration-fast hover:border-white/40 hover:text-on-ink md:inline-flex"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="lg:hidden xl:inline">{t("Search", "Rechercher", "بحث", "Buscar")}</span>
              <kbd className="hidden rounded-xs border border-white/20 px-1.5 py-0.5 font-sans text-xs text-on-ink-muted lg:inline">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("Search for a property", "Rechercher un bien", "البحث عن عقار", "Buscar un inmueble")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink-muted hover:bg-white/10 hover:text-on-ink md:hidden"
            >
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            <div className="hidden sm:block">
              <LanguageSwitch onInk />
            </div>
            <div className="hidden sm:block">
              <ThemeToggle onInk />
            </div>

            {user ? (
              <div className="relative hidden md:block" ref={profileRef}>
                <button
                  ref={profileTriggerRef}
                  type="button"
                  onClick={() => (profileOpen ? setProfileOpen(false) : openProfileMenu("first"))}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      openProfileMenu("first");
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      openProfileMenu("last");
                    }
                  }}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-controls={profileOpen ? "account-menu" : undefined}
                  className="inline-flex h-11 items-center gap-2 rounded-sm px-1.5 text-sm font-semibold text-on-ink hover:bg-white/10"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zellige text-xs font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden max-w-28 truncate xl:inline">{user.name}</span>
                </button>
                {profileOpen ? (
                  <div
                    ref={profileMenuRef}
                    id="account-menu"
                    role="menu"
                    aria-label={t("Account menu", "Menu du compte", "قائمة الحساب", "Menú de la cuenta")}
                    onKeyDown={onProfileKeyDown}
                    style={{ transformOrigin: dir === "rtl" ? "top left" : "top right" }}
                    className="motion-popover absolute end-0 z-50 mt-2 w-64 rounded-md border border-line bg-surface p-1.5 text-fg shadow-md"
                  >
                    <div className="border-b border-line px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <p className="mt-1 text-xs text-zellige dark:text-zellige-light">
                        {roleLabel(user.role, t)}
                      </p>
                    </div>
                    {accountLinks.map((link) => (
                      <Link
                        key={link.href}
                        role="menuitem"
                        href={link.href}
                        onClick={() => setProfileOpen(false)}
                        className="flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm text-fg hover:bg-subtle"
                      >
                        <link.icon className="h-4 w-4 text-muted" aria-hidden="true" />
                        {link.label}
                      </Link>
                    ))}
                    <div className="my-1 border-t border-line" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex min-h-11 w-full items-center gap-2 rounded-sm px-3 text-sm text-danger-text hover:bg-danger-soft"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {t("Sign out", "Se déconnecter", "تسجيل الخروج", "Cerrar sesión")}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-semibold text-on-ink hover:bg-white/10"
                >
                  {t("Sign in", "Connexion", "تسجيل الدخول", "Iniciar sesión")}
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-11 items-center rounded-sm bg-terra px-3.5 text-sm font-semibold text-white hover:bg-terra-hover"
                >
                  {t("Create an account", "Créer un compte", "إنشاء حساب", "Crear una cuenta")}
                </Link>
              </div>
            )}

            {user ? (
              <Link
                href="/dashboard"
                aria-label={t("Dashboard", "Tableau de bord", "لوحة التحكم", "Panel")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-zellige text-xs font-bold text-white md:hidden"
              >
                {getInitials(user.name)}
              </Link>
            ) : (
              <Link
                href="/login"
                aria-label={t("Sign in", "Connexion", "تسجيل الدخول", "Iniciar sesión")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink-muted hover:bg-white/10 hover:text-on-ink md:hidden"
              >
                <UserIcon className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t("Open menu", "Ouvrir le menu", "فتح القائمة", "Abrir menú")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {searchOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28">
          <div
            className="motion-overlay absolute inset-0 bg-[rgba(11,20,24,0.6)]"
            aria-hidden="true"
            onClick={() => setSearchOpen(false)}
          />
          <div
            ref={searchRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("Global search", "Recherche globale", "البحث الشامل", "Búsqueda global")}
            tabIndex={-1}
            className="motion-dialog relative z-10 w-full max-w-xl overflow-hidden rounded-lg border border-line bg-surface text-fg shadow-md"
          >
            <form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <label htmlFor="site-search-input" className="sr-only">
                {t("Search for a property", "Rechercher un bien", "البحث عن عقار", "Buscar un inmueble")}
              </label>
              <input
                id="site-search-input"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t("City, title or property type…", "Ville, titre ou type de bien…", "مدينة، عنوان أو نوع العقار…", "Ciudad, título o tipo de inmueble…")}
                className="h-14 min-w-0 flex-1 rounded-sm bg-transparent px-1 text-base text-fg placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zellige"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t("Close search", "Fermer la recherche", "إغلاق البحث", "Cerrar búsqueda")}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="text-xs text-muted">
                {t("Press Enter to search across all properties.", "Appuyez sur Entrée pour rechercher dans tous les biens.", "اضغط Enter للبحث في جميع العقارات.", "Pulsa Enter para buscar en todos los inmuebles.")}
              </p>
              <button
                type="button"
                onClick={(event) => submitSearch(event)}
                className="inline-flex min-h-11 shrink-0 items-center rounded-sm bg-terra px-4 text-xs font-semibold text-white hover:bg-terra-hover"
              >
                {t("Search", "Rechercher", "بحث", "Buscar")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="motion-overlay absolute inset-0 bg-[rgba(11,20,24,0.6)]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("Navigation menu", "Menu de navigation", "قائمة التنقل", "Menú de navegación")}
            tabIndex={-1}
            className="drawer-panel stack-safe absolute inset-y-0 start-0 flex w-[min(320px,88vw)] flex-col overflow-y-auto overscroll-contain bg-surface p-4 text-fg shadow-md"
          >
            <div className="flex items-center justify-between gap-2">
              <BrandLogo
                href="/"
                tone="light"
                label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")}
                size={32}
              />
              <button
                type="button"
                data-drawer-close="true"
                onClick={() => setMobileOpen(false)}
                aria-label={t("Close menu", "Fermer le menu", "إغلاق القائمة", "Cerrar menú")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-fg"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label={t("Mobile navigation", "Navigation mobile", "تنقل الجوال", "Navegación móvil")}
              className="mt-4 flex flex-col"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeAll}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={
                    isActive(link.href)
                      ? "flex min-h-12 items-center border-b border-line px-1 text-base font-semibold text-fg"
                      : "flex min-h-12 items-center border-b border-line px-1 text-base font-medium text-muted hover:text-fg"
                  }
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-5 space-y-1">
              {user ? (
                <>
                  <div className="mb-2 flex items-center gap-3 px-1 py-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-zellige text-sm font-bold text-white">
                      {getInitials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{roleLabel(user.role, t)}</p>
                    </div>
                  </div>
                  {accountLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeAll}
                      className="flex min-h-12 items-center gap-3 rounded-sm px-2 text-[15px] font-medium text-fg hover:bg-subtle"
                    >
                      <link.icon className="h-4 w-4 text-muted" aria-hidden="true" />
                      {link.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-12 w-full items-center gap-3 rounded-sm px-2 text-[15px] font-medium text-danger-text hover:bg-danger-soft"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {t("Sign out", "Se déconnecter", "تسجيل الخروج", "Cerrar sesión")}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={closeAll}
                    className="inline-flex min-h-12 items-center justify-center rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
                  >
                    {t("Sign in", "Connexion", "تسجيل الدخول", "Iniciar sesión")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeAll}
                    className="inline-flex min-h-12 items-center justify-center rounded-sm bg-terra px-4 text-sm font-semibold text-white hover:bg-terra-hover"
                  >
                    {t("Create an account", "Créer un compte", "إنشاء حساب", "Crear una cuenta")}
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
              <LanguageSwitch placement="top" align="start" />
              <ThemeToggle />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
