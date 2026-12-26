"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { NotificationItem } from "@/lib/types";
import { displayUz } from "@/lib/uzbek";
import { BellIcon } from "@/components/Icons";

export default function NotificationsPage() {
  const { t, lang, user, authLoading, refreshNotifications } = useApp();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch<{ unread_count: number; items: NotificationItem[] }>("/notifications/");
      setItems(res.items);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl leading-[1.14] pb-1">Bildirişnomalarni köriş uçun kiring</h1>
        <Link href="/login" className="inline-block btn-accent text-sm px-6 py-3">
          {t.nav.login}
        </Link>
      </div>
    );
  }

  const markAll = async () => {
    await apiFetch("/notifications/read-all/", { method: "POST" });
    await load();
    await refreshNotifications();
  };

  const markOne = async (id: number) => {
    await apiFetch(`/notifications/${id}/read/`, { method: "POST" });
    await load();
    await refreshNotifications();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-6">
      <div className="flex items-end justify-between gap-3 border-b border-[var(--hairline)] pb-4">
        <h1 className="font-display text-4xl leading-[1.14] pb-1">{t.nav.notifications}</h1>
        <button onClick={markAll} className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vermilion)] cursor-pointer">
          Barçasini öqilgan
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 skeleton" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-[var(--hairline-strong)] p-12 text-center space-y-2">
          <p>Hozirça bildirişnoma yöq</p>
          <p className="text-sm text-[var(--muted)]">
            Sörov, tasdiqlaş yoki baho böyiça yangiliklar şu yerda çiqadi.
          </p>
        </div>
      ) : (
        <div>
          {items.map((n) => (
            <div
              key={n.id}
              className={`py-4 border-b border-[var(--hairline)] flex items-start gap-3.5 ${
                n.is_read ? "" : "bg-[var(--surface-tint)] px-3"
              }`}
            >
              <div
                className={`w-9 h-9 flex items-center justify-center shrink-0 border ${
                  n.is_read ? "border-[var(--hairline)] text-[var(--muted)]" : "border-[var(--vermilion)] text-[var(--vermilion)]"
                }`}
              >
                <BellIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm">{displayUz(n.title, lang)}</div>
                <div className="text-sm text-[var(--muted)] mt-0.5">{displayUz(n.message, lang)}</div>
                <div className="font-mono text-[11px] text-[var(--muted)] mt-1" suppressHydrationWarning>
                  {new Date(n.created_at).toLocaleString("uz-UZ")}
                </div>
              </div>
              {!n.is_read && (
                <button onClick={() => markOne(n.id)} className="font-mono text-[11px] uppercase text-[var(--vermilion)] cursor-pointer shrink-0">
                  Öqildi
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
