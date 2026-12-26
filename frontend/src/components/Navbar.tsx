"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { Lang } from "@/lib/types";
import { formatMinutesToCredits } from "@/locales/translations";
import { BellIcon, BrandLogo, CloseIcon, MenuIcon } from "./Icons";
import { Avatar } from "./Avatar";
import { EditorialButton } from "./editorial/EditorialButton";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t, user, unreadNotifications, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isAdmin = user && (user.role === "admin" || user.role === "moderator");
  const isHome = pathname === "/";

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/offers", label: t.nav.offers },
    ...(user
      ? [
          { href: "/exchanges", label: t.nav.exchanges },
          { href: "/wallet", label: t.nav.wallet },
        ]
      : []),
    ...(isAdmin ? [{ href: "/admin-panel", label: t.nav.admin }] : []),
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push("/");
  };

  const skipLabel =
    lang === "ru" ? "Перейти к основному содержимому" : lang === "en" ? "Skip to main content" : "Asosiy kontentga ötiş";

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[90] focus:bg-[var(--vermilion)] focus:text-white focus:px-4 focus:py-2"
      >
        {skipLabel}
      </a>
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        scrolled || !isHome || mobileOpen
          ? "bg-[rgba(244,241,234,0.92)] backdrop-blur-xl border-b border-[var(--hairline)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[68px] flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <BrandLogo className="w-8 h-8" />
          <span className="font-display text-[1.35rem] leading-[1.12] tracking-[-0.04em]">BIR SOAT</span>
        </Link>

        <nav className="hidden md:flex items-center gap-4 lg:gap-5">
          {navLinks.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] tracking-[0.08em] uppercase ${
                  active ? "text-[var(--vermilion)]" : "text-[var(--muted)] hover:text-[var(--obsidian)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:flex items-center gap-0.5 border border-[var(--hairline)] px-0.5 py-0.5">
            {(["uz", "ru", "en"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`relative min-w-[2.1rem] px-2 py-1 font-mono text-[12px] uppercase tracking-[0.1em] cursor-pointer ${
                  lang === code
                    ? "text-[var(--obsidian)]"
                    : "text-[var(--muted)] hover:text-[var(--obsidian)]"
                }`}
              >
                {code}
                {lang === code && (
                  <span className="absolute left-2 right-2 -bottom-0.5 h-[2px] bg-[var(--vermilion)]" />
                )}
              </button>
            ))}
          </div>

          {user ? (
            <>
              <Link
                href="/wallet"
                className="hidden lg:inline px-1 font-mono text-[11px] tabular-nums text-[var(--obsidian)]"
                title={t.nav.wallet}
              >
                {formatMinutesToCredits(user.balance_minutes)} {t.common.credits}
              </Link>

              <Link
                href="/notifications"
                className="relative p-1.5 text-[var(--muted)] hover:text-[var(--obsidian)]"
                aria-label={t.nav.notifications}
              >
                <BellIcon className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[var(--vermilion)] text-white text-[9px] font-mono flex items-center justify-center">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>

              <Link href="/profile" className="flex items-center">
                <Avatar src={user.profile?.avatar} name={user.profile?.full_name || user.email} size="sm" />
              </Link>

              <button
                onClick={handleLogout}
                className="hidden md:inline px-1 text-[11px] uppercase tracking-[0.08em] text-[var(--muted)] hover:text-[var(--vermilion)] cursor-pointer"
              >
                {t.nav.logout}
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <Link
                href="/login"
                className="text-[13px] uppercase tracking-[0.08em] text-[var(--muted)] hover:text-[var(--obsidian)]"
              >
                {t.nav.login}
              </Link>
              <EditorialButton href="/register" magnetic>
                {t.nav.register}
              </EditorialButton>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 cursor-pointer"
            aria-label="Menu"
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-5 space-y-4">
          <div className="inline-flex items-center gap-1 border border-[var(--hairline)] px-1 py-1">
            {(["uz", "ru", "en"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`relative min-w-[2.6rem] px-3 py-1.5 font-mono text-[13px] uppercase tracking-[0.12em] cursor-pointer ${
                  lang === code ? "text-[var(--obsidian)]" : "text-[var(--muted)]"
                }`}
              >
                {code}
                {lang === code && (
                  <span className="absolute left-2 right-2 -bottom-0.5 h-[2px] bg-[var(--vermilion)]" />
                )}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm uppercase tracking-[0.08em]"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/offers/new" onClick={() => setMobileOpen(false)} className="btn-accent text-center py-3 text-sm">
                  {t.nav.createOffer}
                </Link>
                <button onClick={handleLogout} className="text-left text-sm text-[var(--vermilion)] cursor-pointer">
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-ghost-light text-center py-3 text-sm">
                  {t.nav.login}
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-accent text-center py-3 text-sm">
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
    </>
  );
}
