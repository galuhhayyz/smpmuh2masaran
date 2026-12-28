"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Download,
  GraduationCap,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Mail,
  Menu,
  Newspaper,
  X,
  type LucideIcon,
} from "lucide-react";
import { SiteLogo } from "@/components/SiteLogo";
import { getAuthSession } from "@/lib/auth";

interface HeaderProps {
  schoolName: string;
  schoolShortName: string;
  parentOrg: string;
}

interface NavSubLink {
  label: string;
  href: string;
}

interface NavSubGroup {
  id: string;
  label: string;
  children: NavSubLink[];
}

interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  items?: (NavSubLink | NavSubGroup)[];
}

function isSubGroup(entry: NavSubLink | NavSubGroup): entry is NavSubGroup {
  return "children" in entry;
}

const NAV_MENU: NavMenuItem[] = [
  {
    id: "beranda",
    label: "Beranda",
    href: "/",
    icon: Home,
  },
  {
    id: "tentang",
    label: "Tentang",
    href: "/tentang",
    icon: Info,
    items: [
      { label: "Profil Sekolah", href: "/tentang#profil-sekolah" },
      { label: "Sejarah Singkat", href: "/tentang#sejarah-singkat" },
      { label: "Visi dan Misi", href: "/tentang#visi-misi" },
      { label: "Struktur Organisasi", href: "/tentang#struktur-organisasi" },
      { label: "Sarana Prasarana", href: "/tentang#sarana-prasarana" },
      { label: "Prestasi Sekolah", href: "/tentang#prestasi-sekolah" },
    ],
  },
  {
    id: "layanan",
    label: "Ekstrakurikuler",
    href: "/layanan",
    icon: GraduationCap,
    items: [
      {
        id: "ekskul-wajib",
        label: "Ekstrakurikuler Wajib",
        children: [
          { label: "Tapak Suci", href: "/layanan/tapak-suci" },
          { label: "Hizbul Wathan", href: "/layanan/hizbul-wathan" },
        ],
      },
      {
        id: "bakat-minat",
        label: "Ekstrakurikuler Minat Bakat",
        children: [
          { label: "Drumband", href: "/layanan/drum-band" },
          { label: "Menjahit", href: "/layanan/menjahit" },
        ],
      },
    ],
  },
  {
    id: "berita",
    label: "Berita",
    href: "/berita",
    icon: Newspaper,
    items: [{ label: "Semua Berita", href: "/berita" }],
  },
  {
    id: "agenda",
    label: "Agenda",
    href: "/agenda",
    icon: CalendarDays,
    items: [
      { label: "Agenda Belum Terlaksana", href: "/agenda?status=mendatang" },
      { label: "Agenda Sudah Terlaksana", href: "/agenda?status=selesai" },
    ],
  },
  {
    id: "unduhan",
    label: "Unduhan",
    href: "/unduhan",
    icon: Download,
  },
  {
    id: "kontak",
    label: "Kontak",
    href: "/kontak",
    icon: Mail,
  },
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

  // Desktop dropdown state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Mobile nested accordion state
  const [mobileOpenMenu, setMobileOpenMenu] = useState<string | null>(null);
  const [mobileOpenSub, setMobileOpenSub] = useState<string | null>(null);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeAllMenus = useCallback(() => {
    clearCloseTimer();
    setOpenMenuId(null);
    setOpenSubmenuId(null);
    setDrawerOpen(false);
    setMobileOpenMenu(null);
    setMobileOpenSub(null);
  }, [clearCloseTimer]);

  const scheduleDesktopClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenuId(null);
      setOpenSubmenuId(null);
    }, 150);
  }, [clearCloseTimer]);

  const handleDesktopEnter = useCallback(
    (menuId: string) => {
      clearCloseTimer();
      setOpenMenuId(menuId);
      setOpenSubmenuId((prev) => (openMenuId === menuId ? prev : null));
    },
    [clearCloseTimer, openMenuId]
  );

  useEffect(() => {
    setHasSession(Boolean(getAuthSession()));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bersihkan timer saat unmount
  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  // Tutup semua menu otomatis saat rute atau hash berubah
  useEffect(() => {
    closeAllMenus();
  }, [pathname, closeAllMenus]);

  useEffect(() => {
    const onHashChange = () => closeAllMenus();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [closeAllMenus]);

  // Tutup dropdown desktop saat klik di luar atau tekan Esc
  useEffect(() => {
    if (!openMenuId) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        desktopNavRef.current &&
        !desktopNavRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
        setOpenSubmenuId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const prevTrigger = openMenuId ? triggerRefs.current[openMenuId] : null;
        setOpenMenuId(null);
        setOpenSubmenuId(null);
        prevTrigger?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  // Kelola fokus keyboard, ESC, scroll lock saat drawer mobile terbuka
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

  const toggleMobileMenu = (id: string) => {
    setMobileOpenMenu((prev) => {
      const next = prev === id ? null : id;
      if (next !== prev) setMobileOpenSub(null);
      return next;
    });
  };

  const toggleMobileSub = (id: string) => {
    setMobileOpenSub((prev) => (prev === id ? null : id));
  };

  return (
    <>
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#facc15] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#1f4e27] focus:shadow-lg"
      >
        Langsung ke konten utama
      </a>

      <header
        className={`sticky top-0 z-40 w-full bg-[#1f4e27] text-white transition-all duration-200 ${
          scrolled
            ? "border-b border-[#facc15]/40 shadow-lg shadow-black/15"
            : "border-b border-[#eab308]/30 shadow-sm"
        }`}
      >
        {/* Top bar identitas singkat di desktop (28px + 64px = 92px, aman untuk scroll-mt-24) */}
        <div className="hidden border-b border-white/10 bg-[#173a1d] text-[11px] text-white/85 md:block">
          <div className="container-page flex h-7 items-center justify-between gap-4">
            <p className="truncate font-medium">
              Amal Usaha Muhammadiyah &middot; Induk:{" "}
              <span className="font-semibold text-[#facc15]">{parentOrg}</span>
            </p>
            <p className="shrink-0 text-white/75">
              Portal Resmi Informasi Sekolah &middot; Tugas 2 TIF1336
            </p>
          </div>
        </div>

        <div className="container-page flex h-16 items-center justify-between gap-3">
          {/* Logo & Nama Sekolah */}
          <Link
            href="/"
            onClick={closeAllMenus}
            className="flex min-w-0 items-center gap-3 rounded-xl py-1 pr-2 transition hover:opacity-95 focus-visible:outline-[#facc15]"
            aria-label={`Beranda ${schoolName}`}
          >
            <SiteLogo size="md" inverted />
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
                {schoolShortName}
              </span>
              <span className="block truncate text-[11px] font-semibold text-[#facc15] sm:text-xs">
                {parentOrg}
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop (≥1024px) */}
          <nav
            ref={desktopNavRef}
            aria-label="Navigasi utama"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {NAV_MENU.map((item) => {
              const active = isRouteActive(item.href);
              const hasDropdown = Boolean(item.items && item.items.length > 0);
              const isOpen = openMenuId === item.id;

              if (!hasDropdown) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeAllMenus}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-[#facc15] ${
                      active
                        ? "bg-[#2b5e2e] text-[#facc15]"
                        : "text-white/95 hover:bg-[#2b5e2e] hover:text-[#facc15]"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        className="absolute right-3 bottom-1 left-3 h-0.5 rounded-full bg-[#facc15]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              }

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => handleDesktopEnter(item.id)}
                  onMouseLeave={scheduleDesktopClose}
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(event.relatedTarget as Node)
                    ) {
                      setOpenMenuId((prev) => (prev === item.id ? null : prev));
                      setOpenSubmenuId(null);
                    }
                  }}
                >
                  <button
                    ref={(el) => {
                      triggerRefs.current[item.id] = el;
                    }}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={isOpen}
                    onClick={() => {
                      clearCloseTimer();
                      setOpenMenuId((prev) =>
                        prev === item.id ? null : item.id
                      );
                      setOpenSubmenuId(null);
                    }}
                    className={`relative inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-[#facc15] ${
                      active || isOpen
                        ? "bg-[#2b5e2e] text-[#facc15]"
                        : "text-white/95 hover:bg-[#2b5e2e] hover:text-[#facc15]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#facc15]" : "text-white/80"
                      }`}
                      aria-hidden="true"
                    />
                    {active && (
                      <span
                        className="absolute right-3 bottom-1 left-3 h-0.5 rounded-full bg-[#facc15]"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {/* Panel Dropdown Level 1 */}
                  <div
                    role="menu"
                    aria-label={`Submenu ${item.label}`}
                    className={`absolute top-full left-0 z-50 pt-2 transition-all duration-150 ${
                      isOpen
                        ? "pointer-events-auto translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="min-w-60 rounded-xl border border-[#facc15]/25 bg-[#1f4e27] p-1.5 shadow-xl shadow-black/25">
                      {item.items?.map((entry) => {
                        if (!isSubGroup(entry)) {
                          return (
                            <Link
                              key={entry.href}
                              href={entry.href}
                              role="menuitem"
                              tabIndex={isOpen ? 0 : -1}
                              onClick={closeAllMenus}
                              className="flex items-center rounded-lg px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b5e2e] hover:text-[#facc15] focus-visible:bg-[#2b5e2e] focus-visible:text-[#facc15] focus-visible:outline-[#facc15]"
                            >
                              {entry.label}
                            </Link>
                          );
                        }

                        const subOpen = openSubmenuId === entry.id;
                        return (
                          <div
                            key={entry.id}
                            className="relative"
                            onMouseEnter={() => {
                              clearCloseTimer();
                              setOpenSubmenuId(entry.id);
                            }}
                            onMouseLeave={() => {
                              setOpenSubmenuId((prev) =>
                                prev === entry.id ? null : prev
                              );
                            }}
                          >
                            <button
                              type="button"
                              role="menuitem"
                              aria-haspopup="menu"
                              aria-expanded={subOpen}
                              tabIndex={isOpen ? 0 : -1}
                              onClick={() =>
                                setOpenSubmenuId((prev) =>
                                  prev === entry.id ? null : entry.id
                                )
                              }
                              className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-[#facc15] ${
                                subOpen
                                  ? "bg-[#2b5e2e] text-[#facc15]"
                                  : "text-white hover:bg-[#2b5e2e] hover:text-[#facc15]"
                              }`}
                            >
                              <span>{entry.label}</span>
                              <ChevronRight
                                className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                                  subOpen
                                    ? "translate-x-0.5 text-[#facc15]"
                                    : "text-white/75"
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            {/* Submenu Level 2 (ke kanan) */}
                            <div
                              role="menu"
                              aria-label={`Submenu ${entry.label}`}
                              className={`absolute top-0 left-full z-50 pl-1.5 transition-all duration-150 ${
                                isOpen && subOpen
                                  ? "pointer-events-auto translate-x-0 opacity-100"
                                  : "pointer-events-none -translate-x-1 opacity-0"
                              }`}
                            >
                              <div className="min-w-52 rounded-xl border border-[#facc15]/25 bg-[#1f4e27] p-1.5 shadow-xl shadow-black/25">
                                {entry.children.map((sub) => (
                                  <Link
                                    key={sub.href}
                                    href={sub.href}
                                    role="menuitem"
                                    tabIndex={isOpen && subOpen ? 0 : -1}
                                    onClick={closeAllMenus}
                                    className="flex items-center rounded-lg px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2b5e2e] hover:text-[#facc15] focus-visible:bg-[#2b5e2e] focus-visible:text-[#facc15] focus-visible:outline-[#facc15]"
                                  >
                                    {sub.label}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Aksi kanan */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={hasSession ? "/kelola" : "/masuk"}
              onClick={closeAllMenus}
              className={`hidden items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold shadow-sm transition focus-visible:outline-[#facc15] sm:inline-flex ${
                isRouteActive("/masuk") || isRouteActive("/kelola")
                  ? "bg-white text-[#1f4e27]"
                  : "bg-[#facc15] text-[#1f4e27] hover:bg-[#eab308]"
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-[#2b5e2e] text-white transition hover:border-[#facc15] hover:text-[#facc15] focus-visible:outline-[#facc15] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer (<1024px) dengan Accordion Bertingkat */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Panel Drawer */}
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            className="fixed top-0 right-0 flex h-full w-[min(21rem,90vw)] flex-col bg-[#1f4e27] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/15 bg-[#173a1d] px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <SiteLogo size="sm" inverted />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-sm font-bold text-white">
                    {schoolShortName}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[#facc15]">
                    {parentOrg}
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#2b5e2e] text-white transition hover:border-[#facc15] hover:text-[#facc15] focus-visible:outline-[#facc15]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Menu navigasi mobile"
              className="flex-1 overflow-y-auto px-3 py-4"
            >
              <ul className="space-y-1">
                {NAV_MENU.map((item) => {
                  const active = isRouteActive(item.href);
                  const Icon = item.icon;
                  const hasChildren = Boolean(item.items && item.items.length > 0);
                  const isExpanded = mobileOpenMenu === item.id;

                  if (!hasChildren) {
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={closeAllMenus}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-[#facc15] ${
                            active
                              ? "bg-[#2b5e2e] text-[#facc15] ring-1 ring-[#facc15]/40"
                              : "text-white hover:bg-[#2b5e2e] hover:text-[#facc15]"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#facc15]" : "text-white/80"
                            }`}
                            aria-hidden="true"
                          />
                          {item.label}
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id} className="rounded-xl bg-white/[0.03]">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`mobile-submenu-${item.id}`}
                        onClick={() => toggleMobileMenu(item.id)}
                        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition focus-visible:outline-[#facc15] ${
                          active || isExpanded
                            ? "bg-[#2b5e2e] text-[#facc15]"
                            : "text-white hover:bg-[#2b5e2e] hover:text-[#facc15]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active || isExpanded
                                ? "text-[#facc15]"
                                : "text-white/80"
                            }`}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isExpanded
                              ? "rotate-180 text-[#facc15]"
                              : "text-white/75"
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isExpanded && (
                        <ul
                          id={`mobile-submenu-${item.id}`}
                          className="mt-1 space-y-1 border-l-2 border-[#facc15]/40 pb-2 pl-3 ml-5"
                        >
                          {item.items?.map((entry) => {
                            if (!isSubGroup(entry)) {
                              return (
                                <li key={entry.href}>
                                  <Link
                                    href={entry.href}
                                    onClick={closeAllMenus}
                                    className="flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-white/90 transition hover:bg-[#2b5e2e] hover:text-[#facc15] focus-visible:outline-[#facc15]"
                                  >
                                    {entry.label}
                                  </Link>
                                </li>
                              );
                            }

                            const subExpanded = mobileOpenSub === entry.id;
                            return (
                              <li key={entry.id}>
                                <button
                                  type="button"
                                  aria-expanded={subExpanded}
                                  aria-controls={`mobile-sub-${entry.id}`}
                                  onClick={() => toggleMobileSub(entry.id)}
                                  className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition focus-visible:outline-[#facc15] ${
                                    subExpanded
                                      ? "bg-[#2b5e2e] text-[#facc15]"
                                      : "text-white/95 hover:bg-[#2b5e2e] hover:text-[#facc15]"
                                  }`}
                                >
                                  <span>{entry.label}</span>
                                  <ChevronDown
                                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                                      subExpanded
                                        ? "rotate-180 text-[#facc15]"
                                        : "text-white/75"
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>

                                {subExpanded && (
                                  <ul
                                    id={`mobile-sub-${entry.id}`}
                                    className="mt-1 space-y-1 border-l border-[#facc15]/30 pl-3 ml-3"
                                  >
                                    {entry.children.map((sub) => (
                                      <li key={sub.href}>
                                        <Link
                                          href={sub.href}
                                          onClick={closeAllMenus}
                                          className="flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium text-white/90 transition hover:bg-[#2b5e2e] hover:text-[#facc15] focus-visible:outline-[#facc15]"
                                        >
                                          {sub.label}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-[#facc15] uppercase">
                  Area Pengurus
                </p>
                <Link
                  href={hasSession ? "/kelola" : "/masuk"}
                  onClick={closeAllMenus}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#facc15] px-4 py-3 text-sm font-bold text-[#1f4e27] shadow-sm transition hover:bg-[#eab308] focus-visible:outline-white"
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

            <div className="border-t border-white/15 bg-[#173a1d] px-5 py-3.5 text-xs text-white/75">
              Portal Web &middot; Tugas 2 TIF1336
            </div>
          </div>
        </div>
      )}
    </>
  );
}
