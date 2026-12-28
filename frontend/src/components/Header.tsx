"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  GraduationCap,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  Newspaper,
  X,
} from "lucide-react";
import { SiteLogo } from "@/components/SiteLogo";
import { getAuthSession } from "@/lib/auth";

interface HeaderProps {
  schoolName: string;
  schoolShortName: string;
  parentOrg: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/tentang", label: "Tentang", icon: Info },
  { href: "/layanan", label: "Layanan", icon: GraduationCap },
  { href: "/berita", label: "Berita", icon: Newspaper },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/kontak", label: "Kontak", icon: Mail },
];

export function Header({
  schoolName,
  schoolShortName,
  parentOrg,
}: HeaderProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    setHasSession(Boolean(getAuthSession()));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup drawer saat rute berubah
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Kelola fokus keyboard, ESC, scroll lock saat drawer terbuka
  useEffect(() => {
    if (!drawerOpen) {
      if (wasOpenRef.current) {
        menuButtonRef.current?.focus();
      }
      wasOpenRef.current = false;
      document.body.style.overflow = "";
      return;
    }

    wasOpenRef.current = true;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawerOpen(false);
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-brand-800 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Langsung ke konten utama
      </a>

      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-200 ${
          scrolled
            ? "border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-md"
            : "border-slate-200/70 bg-white/90 backdrop-blur-sm"
        }`}
      >
        {/* Top bar identitas singkat di desktop */}
        <div className="hidden border-b border-brand-900/10 bg-brand-900 text-xs text-brand-50 md:block">
          <div className="container-page flex h-8 items-center justify-between gap-4">
            <p className="truncate font-medium">
              Amal Usaha Muhammadiyah &middot; Induk: {parentOrg}
            </p>
            <p className="shrink-0 text-brand-200">
              Portal Resmi Informasi Sekolah &middot; Tugas 2 TIF1336
            </p>
          </div>
        </div>

        <div className="container-page flex h-16 items-center justify-between gap-3 md:h-[70px]">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 rounded-xl py-1 pr-2 transition hover:opacity-90"
            aria-label={`Beranda ${schoolName}`}
          >
            <SiteLogo size="md" />
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                {schoolShortName}
              </span>
              <span className="block truncate text-[11px] font-medium text-brand-700 sm:text-xs">
                {parentOrg}
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-brand-50 text-brand-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute right-3 bottom-1 left-3 h-0.5 rounded-full bg-brand-700"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Aksi kanan */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={hasSession ? "/kelola" : "/masuk"}
              className={`hidden items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition sm:inline-flex ${
                isRouteActive("/masuk") || isRouteActive("/kelola")
                  ? "bg-accent-500 text-brand-950 shadow-sm"
                  : "bg-brand-700 text-white shadow-sm hover:bg-brand-800"
              }`}
            >
              {hasSession ? (
                <>
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Masuk Staf
                </>
              )}
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Panel Drawer */}
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            className="fixed top-0 right-0 flex h-full w-[min(20rem,88vw)] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <SiteLogo size="sm" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {schoolShortName}
                  </p>
                  <p className="truncate text-[11px] font-medium text-brand-700">
                    {parentOrg}
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Menu navigasi mobile" className="flex-1 overflow-y-auto px-3 py-4">
              <ul className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isRouteActive(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                          active
                            ? "bg-brand-50 text-brand-800 ring-1 ring-brand-200"
                            : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 ${
                              active ? "text-brand-700" : "text-slate-400"
                            }`}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <ChevronRight
                          className={`h-4 w-4 ${
                            active ? "text-brand-700" : "text-slate-300"
                          }`}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Area Pengurus
                </p>
                <Link
                  href={hasSession ? "/kelola" : "/masuk"}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
                >
                  {hasSession ? (
                    <>
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Buka Dashboard Kelola
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      Masuk Staf / Pengurus
                    </>
                  )}
                </Link>
              </div>
            </nav>

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 text-xs text-slate-500">
              Portal Web &middot; Tugas 2 TIF1336
            </div>
          </div>
        </div>
      )}
    </>
  );
}
