"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { WalletOverview } from "@/lib/types";
import { formatMinutesToCredits } from "@/locales/translations";
import { EmptyState, PageHeader } from "@/components/ui";
import { TimeCard } from "@/components/editorial/TimeCard";

export default function WalletPage() {
  const { t, user, authLoading, showToast, refreshUser } = useApp();
  const [data, setData] = useState<WalletOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const [giftOpen, setGiftOpen] = useState(false);
  const [recipient, setRecipient] = useState("");
  const [giftMinutes, setGiftMinutes] = useState(30);
  const [giftNote, setGiftNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadWallet = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch<WalletOverview>("/wallet/");
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl leading-[1.14] pb-1">Vaqt bankini köriş uçun kiring</h1>
        <Link href="/login" className="inline-block btn-accent text-sm px-6 py-3">
          {t.nav.login}
        </Link>
      </div>
    );
  }

  const handleGift = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/wallet/gift/", {
        method: "POST",
        body: JSON.stringify({
          recipient: recipient.trim(),
          amount_minutes: Number(giftMinutes),
          note: giftNote.trim(),
        }),
      });
      showToast(`${giftMinutes} daqiqa vaqt krediti muvaffaqiyatli hadya qilindi!`);
      setGiftOpen(false);
      setRecipient("");
      setGiftNote("");
      await Promise.all([loadWallet(), refreshUser()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Hadya yuborişda xatolik", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSponsorship = async () => {
    setSubmitting(true);
    try {
      await apiFetch("/wallet/sponsorship/", {
        method: "POST",
        body: JSON.stringify({
          reason: "BIR SOAT ijtimoiy homiylik fondidan boşlanğiç kömak",
        }),
      });
      showToast("Homiylik fondidan hisobingizga +60 daqiqa (1.0 kredit) ajratildi!");
      await Promise.all([loadWallet(), refreshUser()]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Sörov rad etildi", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const starterSeen = data?.transactions.some((tx) => tx.transaction_type === "starter_bonus");

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageHeader eyebrow={t.hero.ruleHighlight} title={t.nav.wallet} subtitle={t.common.notMoneyNote} />

      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
        <TimeCard
          minutes={data?.wallet.balance_minutes ?? user?.balance_minutes ?? 0}
          creditsLabel={`${formatMinutesToCredits(data?.wallet.balance_minutes ?? user?.balance_minutes ?? 0)} ${t.common.credits}`}
          starterLabel={starterSeen ? "starter_bonus" : undefined}
          earned={data?.total_earned_minutes ?? 0}
          spent={data?.total_spent_minutes ?? 0}
          holder={user?.profile?.full_name || user?.email}
        />

        <div className="space-y-4">
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            Balans va tranzaksiyalar atomar tarzda yangilanadi. Kredit pul emas — faqat vaqt.
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setGiftOpen(true)}
              className="btn-accent text-left px-5 py-3 text-[12px] uppercase tracking-[0.12em] cursor-pointer"
            >
              Kredit hadya qiliş
            </button>
            <button
              onClick={handleSponsorship}
              disabled={submitting}
              className="border border-[var(--hairline-strong)] px-5 py-3 text-left text-[12px] uppercase tracking-[0.12em] cursor-pointer disabled:opacity-50"
            >
              Homiylik fondidan söraş
            </button>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between border-b border-[var(--hairline)] pb-3 mb-1">
          <h2 className="font-display text-3xl">Tranzaksiyalar</h2>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            {data?.transactions.length ?? 0} ta
          </span>
        </div>

        {loading ? (
          <div className="space-y-0">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 skeleton my-2" />
            ))}
          </div>
        ) : !data || data.transactions.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              title="Hali tranzaksiyalar yöq"
              description="Yordam berib yoki olib, kredit harakatlari şu yerda körinadi."
              actionLabel="Yordam topiş"
              actionHref="/offers"
            />
          </div>
        ) : (
          <div>
            {data.transactions.map((tx) => {
              const isIn = tx.direction === "in";
              return (
                <div
                  key={tx.id}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 py-4 border-b border-[var(--hairline)]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vermilion)]">
                        {t.txTypes[tx.transaction_type]}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        <span suppressHydrationWarning>{new Date(tx.created_at).toLocaleString("uz-UZ")}</span>
                      </span>
                    </div>
                    <div className="mt-1 text-sm">
                      {isIn ? `${tx.from_user_name} → Siz` : `Siz → ${tx.to_user_name}`}
                    </div>
                    {tx.note && <div className="text-xs text-[var(--muted)] mt-1">{tx.note}</div>}
                  </div>
                  <div className="sm:text-right">
                    <div className={`font-mono text-lg tabular-nums ${isIn ? "text-[var(--vermilion)]" : ""}`}>
                      {isIn ? "+" : "−"}
                      {tx.amount_minutes} DAQ
                    </div>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      {formatMinutesToCredits(tx.amount_minutes)} {t.common.credits} · {t.statuses[tx.status]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {giftOpen && (
        <div className="fixed inset-0 z-50 bg-[rgba(17,17,16,0.55)] flex items-center justify-center p-4">
          <div className="bg-[var(--cream)] border border-[var(--hairline)] max-w-md w-full p-6 space-y-5">
            <div>
              <h3 className="font-display text-3xl">Vaqt krediti hadya qiliş</h3>
              <p className="text-sm text-[var(--muted)] mt-1">
                Hamjamiyatdagi boşqa foydalanuvçiga öz vaqt kreditingizdan hadya qiling.
              </p>
            </div>

            <form onSubmit={handleGift} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                  Qabul qiluvçi email yoki telefoni *
                </label>
                <input
                  type="text"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="jasur@birsoat.uz yoki +998903334455"
                  className="field"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                  Miqdor (daqiqa) *
                </label>
                <select
                  value={giftMinutes}
                  onChange={(e) => setGiftMinutes(Number(e.target.value))}
                  className="field bg-transparent"
                >
                  <option value={15}>15 daqiqa (0.25 kredit)</option>
                  <option value={30}>30 daqiqa (0.5 kredit)</option>
                  <option value={60}>60 daqiqa (1.0 kredit)</option>
                  <option value={120}>120 daqiqa (2.0 kredit)</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">Izoh</label>
                <input
                  type="text"
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Yaxşiligingiz uçun rahmat!"
                  className="field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGiftOpen(false)}
                  className="px-4 py-2 border border-[var(--hairline-strong)] text-xs cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button type="submit" disabled={submitting} className="px-5 py-2 btn-accent text-xs cursor-pointer">
                  {submitting ? t.common.loading : "Hadya yuboriş"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
