"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { BellIcon, ClockIcon, PlusIcon, SearchIcon, UsersIcon } from "./Icons";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, unreadNotifications, t } = useApp();

  if (!user) return null;

  const items = [
    { href: "/offers", label: t.nav.offers, icon: SearchIcon },
    { href: "/exchanges", label: t.nav.exchanges, icon: UsersIcon },
    { href: "/offers/new", label: t.nav.createOffer, icon: PlusIcon, primary: true },
    { href: "/wallet", label: t.nav.wallet, icon: ClockIcon },
    {
      href: "/notifications",
      label: t.nav.notifications,
      icon: BellIcon,
      badge: unreadNotifications,
    },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[rgba(244,241,234,0.96)] backdrop-blur-xl border-t border-[var(--hairline)] safe-bottom"
      aria-label="Asosiy menyu"
    >
      <div className="grid grid-cols-5 gap-1 px-2 pt-2 pb-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/offers/new"
              ? pathname === "/offers/new"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                item.primary
                  ? "text-[var(--cream)]"
                  : active
                  ? "text-[var(--vermilion)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <span
                className={`relative flex items-center justify-center ${
                  item.primary ? "w-10 h-10 -mt-4 bg-[var(--vermilion)] text-white" : ""
                }`}
              >
                <Icon className="w-5 h-5" />
                {!!item.badge && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-[var(--obsidian)] text-[var(--cream)] text-[9px] font-mono flex items-center justify-center">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>
              <span className="truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
