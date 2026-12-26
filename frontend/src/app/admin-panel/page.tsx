"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import {
  AdminStats,
  CategoryItem,
  ExchangeItem,
  OfferItem,
  ReportItem,
  TransactionItem,
  UserDetail,
} from "@/lib/types";
import { formatMinutesToCredits } from "@/locales/translations";

type Tab =
  | "overview"
  | "users"
  | "offers"
  | "reports"
  | "disputes"
  | "transactions"
  | "categories";

export default function AdminPanelPage() {
  const { t, user, authLoading, showToast } = useApp();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<UserDetail[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [disputes, setDisputes] = useState<ExchangeItem[]>([]);
  const [txs, setTxs] = useState<TransactionItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [newCat, setNewCat] = useState({
    name_uz: "",
    name_ru: "",
    name_en: "",
    icon: "sparkles",
  });

  const isAdmin = !!user && user.role === "admin";

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    const [s, u, o, r, d, tx, c] = await Promise.all([
      apiFetch<AdminStats>("/auth/admin/stats/").catch(() => null),
      apiFetch<UserDetail[]>("/auth/admin/users/").catch(() => []),
      apiFetch<OfferItem[]>("/offers/?all=1").catch(() => []),
      apiFetch<ReportItem[]>("/reviews/admin/reports/").catch(() => []),
      apiFetch<ExchangeItem[]>("/exchanges/admin/disputes/").catch(() => []),
      apiFetch<TransactionItem[]>("/wallet/admin/transactions/").catch(
        () => [],
      ),
      apiFetch<CategoryItem[]>("/skills/categories/").catch(() => []),
    ]);
    setStats(s);
    setUsers(u);
    setOffers(o);
    setReports(r);
    setDisputes(d);
    setTxs(tx);
    setCategories(c);
  }, [isAdmin]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-[var(--muted)]">
        Yuklanmoqda...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl leading-[1.14] pb-1 text-[var(--obsidian)]">
          Faqat administrator uçun
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Bu sahifa faqat platforma egasi uçun. Oddiy foydalanuvçilar bu yerga kira olmaydi.
        </p>
        <Link
          href="/login"
          className="inline-block bg-[var(--vermilion)] text-white font-bold text-sm px-6 py-3 "
        >
          {t.nav.login}
        </Link>
      </div>
    );
  }

  const userAction = async (
    id: number,
    action: string,
    extra: Record<string, unknown> = {},
  ) => {
    try {
      await apiFetch(`/auth/admin/users/${id}/action/`, {
        method: "POST",
        body: JSON.stringify({ action, ...extra }),
      });
      showToast("Amal bajarildi.");
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const reportAction = async (id: number, status: string) => {
    try {
      await apiFetch(`/reviews/admin/reports/${id}/status/`, {
        method: "POST",
        body: JSON.stringify({ status }),
      });
      showToast("Şikoyat holati yangilandi.");
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const offerAction = async (id: number, status: string) => {
    try {
      await apiFetch(`/offers/${id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      showToast("E'lon holati yangilandi.");
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const disputeAction = async (id: number, action: "resume" | "cancel") => {
    try {
      await apiFetch(`/exchanges/admin/disputes/${id}/resolve/`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      showToast(action === "resume" ? "Almaşinuv jarayonga qaytarildi." : "Nizoli almaşinuv bekor qilindi.");
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/skills/categories/", {
        method: "POST",
        body: JSON.stringify(newCat),
      });
      setNewCat({ name_uz: "", name_ru: "", name_en: "", icon: "sparkles" });
      showToast("Kategoriya qöşildi.");
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Statistika" },
    { key: "users", label: `Foydalanuvçilar (${users.length})` },
    { key: "offers", label: `E'lonlar (${offers.length})` },
    {
      key: "reports",
      label: `Şikoyatlar (${reports.filter((r) => r.status === "open").length})`,
    },
    { key: "disputes", label: `Nizolar (${disputes.length})` },
    { key: "transactions", label: "Tranzaksiyalar" },
    { key: "categories", label: "Kategoriyalar" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--vermilion)]">
          Administrator paneli
        </span>
        <h1 className="font-display text-4xl leading-[1.14] pb-1 text-[var(--obsidian)] mt-1">
          BIR SOAT boşqaruvi
        </h1>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`px-4 py-2.5 text-sm font-bold shrink-0 cursor-pointer transition-all ${
              tab === item.key
                ? "bg-[var(--vermilion)] text-white"
                : "bg-[var(--cream)] border border-[var(--hairline)] text-[var(--muted)] hover:border-[var(--vermilion)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Jami foydalanuvçilar", value: stats.users_count },
            { label: "Tasdiqlanganlar", value: stats.verified_users_count },
            { label: "Faol e'lonlar", value: stats.active_offers_count },
            { label: "Jami e'lonlar", value: stats.total_offers_count },
            {
              label: "Yakunlangan almaşinuvlar",
              value: stats.completed_exchanges_count,
            },
            {
              label: "Jarayondagi almaşinuvlar",
              value: stats.in_progress_exchanges_count,
            },
            { label: "Oçiq şikoyatlar", value: stats.open_reports_count },
            {
              label: "Aylanmadagi vaqt",
              value: `${formatMinutesToCredits(stats.total_minutes_circulated)} kredit`,
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-[var(--cream)] border border-[var(--hairline)] p-5 "
            >
              <div className="text-2xl sm:text-3xl font-medium text-[var(--obsidian)]">
                {s.value}
              </div>
              <div className="text-xs font-semibold text-[var(--muted)] mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="bg-[var(--cream)] border border-[var(--hairline)] overflow-x-auto ">
          <table className="w-full text-sm">
            <thead className="bg-[var(--cream)] text-xs text-[var(--muted)] uppercase">
              <tr>
                <th className="text-left px-4 py-3">Foydalanuvçi</th>
                <th className="text-left px-4 py-3">Rol</th>
                <th className="text-left px-4 py-3">Balans</th>
                <th className="text-left px-4 py-3">Holat</th>
                <th className="text-right px-4 py-3">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--cream)]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[var(--obsidian)]">
                      {u.profile?.full_name || u.email}
                    </div>
                    <div className="text-xs text-[var(--muted)]">
                      {u.email} • {u.phone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {t.roles[u.role]}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[var(--obsidian)]">
                    {u.balance_minutes} daq
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-bold px-2 py-1 ${
                        u.is_active
                          ? "bg-[var(--surface-tint)] text-[var(--obsidian)]"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {u.is_active ? "Faol" : "Bloklangan"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5 flex-wrap">
                      <button
                        onClick={() => userAction(u.id, "toggle_verify")}
                        className="text-xs font-bold px-2.5 py-1.5 bg-[var(--surface-tint)] text-[var(--obsidian)] hover:bg-[var(--surface-tint)] cursor-pointer"
                      >
                        {u.profile?.is_verified
                          ? "Tasdiqni oliş"
                          : "Tasdiqlaş"}
                      </button>
                      <button
                        onClick={() =>
                          userAction(u.id, "grant_sponsorship", {
                            amount_minutes: 60,
                          })
                        }
                        className="text-xs font-bold px-2.5 py-1.5 bg-[var(--surface-tint)] text-[var(--obsidian)] hover:bg-[var(--surface-tint)] cursor-pointer"
                      >
                        +60 daq
                      </button>
                      <button
                        onClick={() => userAction(u.id, "toggle_active")}
                        className="text-xs font-bold px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        {u.is_active ? "Çeklaş" : "Faollaştiriş"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "offers" && (
        <div className="space-y-3">
          {offers.map((o) => (
            <div
              key={o.id}
              className="bg-[var(--cream)] border border-[var(--hairline)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <Link
                  href={`/offers/${o.id}`}
                  className="font-bold text-[var(--obsidian)] hover:text-[var(--vermilion)]"
                >
                  {o.title}
                </Link>
                <div className="text-xs text-[var(--muted)] mt-0.5">
                  {o.user_detail.full_name} • {o.duration_minutes} daq •{" "}
                  {t.statuses[o.status]}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {o.status !== "closed" && (
                  <button
                    onClick={() => offerAction(o.id, "closed")}
                    className="text-xs font-bold px-3 py-1.5 bg-rose-50 text-rose-700 cursor-pointer"
                  >
                    Yopiş
                  </button>
                )}
                {o.status !== "active" && (
                  <button
                    onClick={() => offerAction(o.id, "active")}
                    className="text-xs font-bold px-3 py-1.5 bg-[var(--surface-tint)] text-[var(--obsidian)] cursor-pointer"
                  >
                    Faollaştiriş
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-3">
          {reports.length === 0 && (
            <div className="bg-[var(--cream)] border border-[var(--hairline)] p-8 text-center text-sm text-[var(--muted)]">
              Şikoyatlar yöq.
            </div>
          )}
          {reports.map((r) => (
            <div
              key={r.id}
              className="bg-[var(--cream)] border border-[var(--hairline)] p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-sm font-bold text-[var(--obsidian)]">
                  {r.reporter_detail.full_name} →{" "}
                  {r.reported_user_detail.full_name}
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-[var(--surface-tint)]">
                  {t.statuses[r.status]}
                </span>
              </div>
              {r.offer_title && (
                <div className="text-xs text-[var(--muted)]">
                  E’lon: {r.offer_title}
                </div>
              )}
              <p className="text-sm text-[var(--obsidian)]">{r.reason}</p>
              <div className="flex gap-2 pt-1">
                {(["reviewing", "resolved", "dismissed"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => reportAction(r.id, st)}
                    className="text-xs font-bold px-3 py-1.5 bg-[var(--surface-tint)] text-[var(--obsidian)] hover:bg-[var(--surface-tint)] cursor-pointer"
                  >
                    {t.statuses[st]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "disputes" && (
        <div className="space-y-3">
          {disputes.length === 0 && (
            <div className="bg-[var(--cream)] border border-[var(--hairline)] p-8 text-center text-sm text-[var(--muted)]">
              Oçiq nizolar yöq.
            </div>
          )}
          {disputes.map((ex) => (
            <div
              key={ex.id}
              className="bg-[var(--cream)] border border-[var(--hairline)] p-5 space-y-3"
            >
              <div className="text-sm font-bold text-[var(--obsidian)]">
                #{ex.id} · {ex.offer_title}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {ex.provider_detail.full_name} → {ex.receiver_detail.full_name} · {ex.actual_minutes} daq
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => disputeAction(ex.id, "resume")}
                  className="text-xs font-bold px-3 py-1.5 bg-[var(--surface-tint)] text-[var(--obsidian)] cursor-pointer"
                >
                  Jarayonga qaytariş
                </button>
                <button
                  onClick={() => disputeAction(ex.id, "cancel")}
                  className="text-xs font-bold px-3 py-1.5 bg-rose-50 text-rose-700 cursor-pointer"
                >
                  Bekor qiliş
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "transactions" && (
        <div className="bg-[var(--cream)] border border-[var(--hairline)] overflow-x-auto ">
          <table className="w-full text-sm">
            <thead className="bg-[var(--cream)] text-xs text-[var(--muted)] uppercase">
              <tr>
                <th className="text-left px-4 py-3">ID</th>
                <th className="text-left px-4 py-3">Tur</th>
                <th className="text-left px-4 py-3">Kimdan → Kimga</th>
                <th className="text-left px-4 py-3">Miqdor</th>
                <th className="text-left px-4 py-3">Idempotency key</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {txs.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-3 font-mono text-xs">#{tx.id}</td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {t.txTypes[tx.transaction_type]}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {tx.from_user_name} → <strong>{tx.to_user_name}</strong>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold">
                    {tx.amount_minutes} daq
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--muted)] max-w-[220px] truncate">
                    {tx.idempotency_key}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--cream)] border border-[var(--hairline)] p-6 space-y-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between text-sm py-1.5 border-b border-[var(--hairline)] last:border-0"
              >
                <span className="font-semibold text-[var(--obsidian)]">
                  {c.name_uz}
                </span>
                <span className="text-xs text-[var(--muted)]">
                  {c.name_ru} • {c.name_en}
                </span>
              </div>
            ))}
          </div>
          <form
            onSubmit={addCategory}
            className="bg-[var(--cream)] border border-[var(--hairline)] p-6 space-y-3"
          >
            <h3 className="font-medium text-[var(--obsidian)]">
              Yangi kategoriya
            </h3>
            {(["name_uz", "name_ru", "name_en"] as const).map((k) => (
              <input
                key={k}
                required
                value={newCat[k]}
                onChange={(e) => setNewCat({ ...newCat, [k]: e.target.value })}
                placeholder={k}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm"
              />
            ))}
            <button className="bg-[var(--vermilion)] text-white font-bold text-sm px-5 py-2.5 cursor-pointer">
              Qöşiş
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
