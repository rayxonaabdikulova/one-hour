"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { ExchangeItem, HelpRequestItem } from "@/lib/types";
import { formatMinutesToCredits } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { CheckCircleIcon, StarIcon } from "@/components/Icons";
import { ConfirmDialog, EmptyState, PageHeader, StatusBadge } from "@/components/ui";

type TabType = "active" | "incoming" | "outgoing" | "completed";

export default function ExchangesPage() {
  const { t, lang, user, authLoading, showToast, refreshUser } = useApp();
  const [tab, setTab] = useState<TabType>("active");
  const [exchanges, setExchanges] = useState<ExchangeItem[]>([]);
  const [requests, setRequests] = useState<HelpRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [reviewingEx, setReviewingEx] = useState<ExchangeItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [confirmingEx, setConfirmingEx] = useState<ExchangeItem | null>(null);
  const [minutesMap, setMinutesMap] = useState<Record<number, number>>({});

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [exs, reqs] = await Promise.all([
        apiFetch<ExchangeItem[]>("/exchanges/"),
        apiFetch<HelpRequestItem[]>("/requests/"),
      ]);
      setExchanges(exs);
      setRequests(reqs);
      const map: Record<number, number> = {};
      exs.forEach((e) => {
        map[e.id] = e.actual_minutes;
      });
      setMinutesMap(map);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl leading-[1.14] pb-1">Almaşinuvlarni köriş uçun kiring</h1>
        <Link href="/login" className="inline-block btn-accent text-sm px-6 py-3">
          {t.nav.login}
        </Link>
      </div>
    );
  }

  const handleRequestAction = async (id: number, action: "accept" | "reject" | "cancel") => {
    setBusyId(`req-${id}-${action}`);
    try {
      await apiFetch(`/requests/${id}/${action}/`, { method: "POST" });
      showToast(
        action === "accept"
          ? "Sörov qabul qilindi! Yangi almaşinuv boşlandi."
          : action === "reject"
          ? "Sörov rad etildi."
          : "Sörov bekor qilindi."
      );
      await loadData();
      if (action === "accept") setTab("active");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmExchange = async (ex: ExchangeItem) => {
    setBusyId(`ex-confirm-${ex.id}`);
    try {
      const updated = await apiFetch<ExchangeItem>(`/exchanges/${ex.id}/confirm/`, {
        method: "POST",
        body: JSON.stringify({ actual_minutes: minutesMap[ex.id] || ex.actual_minutes }),
      });
      await refreshUser();
      await loadData();
      if (updated.status === "completed") {
        showToast(
          `Almaşinuv yakunlandi! ${updated.actual_minutes} daqiqa vaqt krediti atomar tarzda ötkazildi.`
        );
        setTab("completed");
      } else {
        showToast("Tasdiğingiz saqlandi! Ikkinçi tomon tasdiqlaşi bilan kredit ötkaziladi.", "info");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Tasdiqlaşda xatolik", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDispute = async (ex: ExchangeItem) => {
    if (!confirm("Uşbu almaşinuvni nizoli holatga ötkazmoqçimisiz?")) return;
    setBusyId(`ex-dispute-${ex.id}`);
    try {
      await apiFetch(`/exchanges/${ex.id}/dispute/`, { method: "POST" });
      showToast("Nizo qayd etildi. Moderator körib çiqadi.", "info");
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingEx) return;
    setBusyId(`rev-${reviewingEx.id}`);
    try {
      await apiFetch("/reviews/", {
        method: "POST",
        body: JSON.stringify({
          exchange: reviewingEx.id,
          rating,
          comment: comment.trim(),
        }),
      });
      showToast("Bahoyingiz muvaffaqiyatli saqlandi! Rahmat.");
      setReviewingEx(null);
      setRating(5);
      setComment("");
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    } finally {
      setBusyId(null);
    }
  };

  const activeExchanges = exchanges.filter((e) => e.status === "in_progress" || e.status === "disputed");
  const completedExchanges = exchanges.filter((e) => e.status === "completed" || e.status === "cancelled");
  const incomingRequests = requests.filter((r) => r.provider === user?.id);
  const outgoingRequests = requests.filter((r) => r.requester === user?.id);

  const tabs = [
    { key: "incoming" as const, label: "Kiruvçi", count: incomingRequests.filter((r) => r.status === "pending").length },
    { key: "outgoing" as const, label: "Çiquvçi", count: outgoingRequests.length },
    { key: "active" as const, label: "Jarayonda", count: activeExchanges.length },
    { key: "completed" as const, label: "Yakunlangan", count: completedExchanges.length },
  ];

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageHeader
        eyebrow="Ikki tomon tasdiq"
        title={t.nav.exchanges}
        subtitle="Yordam sörovlaringiz va faol vaqt almaşinuvlarini şu yerdan boşqaring."
      />

      <div className="border border-[var(--hairline)] bg-[var(--surface-tint)] p-5 text-sm text-[var(--muted)] space-y-2">
        <p className="font-medium text-[var(--obsidian)]">Dars yoki yordam qanday ötkaziladi</p>
        <p>1. Yordam beruvçi e’lon joylaydi. Yordam oluvçi şu e’longa sörov yuboradi.</p>
        <p>2. Yordam beruvçi sörovni şu yerda, Kiruvçi bölimida qabul qiladi.</p>
        <p>3. Dars yoki yordam ötgandan keyin ikkala tomon ham tasdiqlaydi. Şundan keyin kredit ötkaziladi.</p>
      </div>

      <div className="relative flex items-center gap-6 overflow-x-auto border-b border-[var(--hairline)]">
        {tabs.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`relative pb-3 text-[13px] uppercase tracking-[0.1em] shrink-0 cursor-pointer ${
              tab === item.key ? "text-[var(--obsidian)]" : "text-[var(--muted)]"
            }`}
          >
            {item.label}{" "}
            <span className="font-mono text-[11px]">{item.count}</span>
            {tab === item.key && (
              <motion.span
                layoutId="exchange-tab"
                className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--vermilion)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 skeleton" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {tab === "active" && (
            <>
              {activeExchanges.length === 0 ? (
                <EmptyState
                  title="Hozirça jarayondagi almaşinuvlar yöq"
                  description="Yordam sörovi qabul qilingaç, u şu yerda paydo böladi."
                  actionLabel="Yordam takliflarini köriş"
                  actionHref="/offers"
                />
              ) : (
                activeExchanges.map((ex) => {
                  const amProvider = user?.id === ex.provider;
                  const iConfirmed = amProvider ? ex.provider_confirmed : ex.receiver_confirmed;
                  const otherParty = amProvider ? ex.receiver_detail : ex.provider_detail;
                  const canEditMinutes = !ex.provider_confirmed && !ex.receiver_confirmed;

                  return (
                    <article key={ex.id} className="border border-[var(--hairline)] bg-[var(--surface-tint)] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <StatusBadge tone={ex.status === "disputed" ? "danger" : "warning"}>
                              {t.statuses[ex.status]}
                            </StatusBadge>
                            <span className="font-mono text-[11px] text-[var(--muted)]">
                              #{ex.id} · {amProvider ? "Siz yordam beruvçisiz" : "Siz yordam oluvçisiz"}
                            </span>
                          </div>
                          <h3 className="font-display text-2xl mt-2">
                            <Link href={`/offers/${ex.offer_id}`} className="hover:text-[var(--vermilion)]">
                              {displayUz(ex.offer_title, lang)}
                            </Link>
                          </h3>
                          <p className="text-sm text-[var(--muted)] mt-1">
                            {otherParty.full_name} ·{" "}
                            <span suppressHydrationWarning>{new Date(ex.scheduled_at).toLocaleString("uz-UZ")}</span>
                          </p>
                        </div>
                        <div className="font-mono text-sm tabular-nums text-[var(--vermilion)]">
                          {ex.actual_minutes} DAQ · {formatMinutesToCredits(ex.actual_minutes)} {t.common.credits}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4 border-t border-[var(--hairline)] pt-4">
                        <div className="flex items-start gap-2">
                          <CheckCircleIcon
                            className={`w-4 h-4 mt-0.5 ${ex.provider_confirmed ? "text-[var(--vermilion)]" : "text-[var(--muted)]"}`}
                          />
                          <div>
                            <div className="text-sm">Yordam beruvçi: {ex.provider_detail.full_name}</div>
                            <div className="font-mono text-[11px] text-[var(--muted)]">
                              {ex.provider_confirmed ? "Tasdiqladi" : "Kutilmoqda"}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircleIcon
                            className={`w-4 h-4 mt-0.5 ${ex.receiver_confirmed ? "text-[var(--vermilion)]" : "text-[var(--muted)]"}`}
                          />
                          <div>
                            <div className="text-sm">Yordam oluvçi: {ex.receiver_detail.full_name}</div>
                            <div className="font-mono text-[11px] text-[var(--muted)]">
                              {ex.receiver_confirmed ? "Tasdiqladi" : "Kutilmoqda"}
                            </div>
                          </div>
                        </div>
                      </div>

                      {ex.status === "in_progress" && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          {canEditMinutes ? (
                            <label className="flex items-center gap-2 text-xs">
                              Haqiqiy vaqt
                              <select
                                value={minutesMap[ex.id] || ex.actual_minutes}
                                onChange={(e) =>
                                  setMinutesMap((prev) => ({ ...prev, [ex.id]: Number(e.target.value) }))
                                }
                                className="border border-[var(--hairline)] bg-transparent px-2 py-1 font-mono"
                              >
                                {[30, 45, 60, 90, 120].map((m) => (
                                  <option key={m} value={m}>
                                    {m} DAQ
                                  </option>
                                ))}
                              </select>
                            </label>
                          ) : (
                            <div className="font-mono text-xs">Vaqt: {ex.actual_minutes} DAQ</div>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleDispute(ex)}
                              disabled={busyId === `ex-dispute-${ex.id}`}
                              className="px-3 py-2 border border-[var(--hairline-strong)] text-xs cursor-pointer"
                            >
                              Nizo oçiş
                            </button>
                            {!iConfirmed ? (
                              <button
                                onClick={() => setConfirmingEx(ex)}
                                disabled={busyId === `ex-confirm-${ex.id}`}
                                className="px-4 py-2 btn-accent text-xs cursor-pointer"
                              >
                                {busyId === `ex-confirm-${ex.id}` ? t.common.loading : "Tasdiqlaş"}
                              </button>
                            ) : (
                              <StatusBadge tone="success">Ikkinçi tomon kutilmoqda</StatusBadge>
                            )}
                          </div>
                        </div>
                      )}

                      {ex.status === "disputed" && (
                        <StatusBadge tone="danger">Nizo · administrator körib çiqadi</StatusBadge>
                      )}
                    </article>
                  );
                })
              )}
            </>
          )}

          {tab === "incoming" &&
            (incomingRequests.length === 0 ? (
              <p className="text-sm text-[var(--muted)] py-8">Hozirça kelgan sörovlar yöq.</p>
            ) : (
              incomingRequests.map((req) => (
                <article key={req.id} className="border-b border-[var(--hairline)] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <StatusBadge>{t.statuses[req.status]}</StatusBadge>
                    <h3 className="font-display text-xl mt-2 leading-[1.16] pb-0.5">{displayUz(req.offer_detail.title, lang)}</h3>
                    <p className="text-sm text-[var(--muted)] mt-1">
                      Sörovçi:{" "}
                      <Link href={`/users/${req.requester}`} className="text-[var(--obsidian)] underline-offset-2 hover:underline">
                        {req.requester_detail.full_name}
                      </Link>
                    </p>
                    {req.message && <p className="text-sm mt-2 italic text-[var(--muted)]">“{req.message}”</p>}
                  </div>
                  {req.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRequestAction(req.id, "reject")}
                        disabled={busyId === `req-${req.id}-reject`}
                        className="px-4 py-2 border border-[var(--hairline-strong)] text-xs cursor-pointer"
                      >
                        Rad etiş
                      </button>
                      <button
                        onClick={() => handleRequestAction(req.id, "accept")}
                        disabled={busyId === `req-${req.id}-accept`}
                        className="px-4 py-2 btn-accent text-xs cursor-pointer"
                      >
                        Qabul qiliş
                      </button>
                    </div>
                  )}
                </article>
              ))
            ))}

          {tab === "outgoing" &&
            (outgoingRequests.length === 0 ? (
              <p className="text-sm text-[var(--muted)] py-8">Siz hali sörov yubormagansiz.</p>
            ) : (
              outgoingRequests.map((req) => (
                <article key={req.id} className="border-b border-[var(--hairline)] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <StatusBadge>{t.statuses[req.status]}</StatusBadge>
                    <h3 className="font-display text-xl mt-2 leading-[1.16] pb-0.5">{displayUz(req.offer_detail.title, lang)}</h3>
                    <p className="text-sm text-[var(--muted)] mt-1">Yordam beruvçi: {req.provider_detail.full_name}</p>
                  </div>
                  {req.status === "pending" && (
                    <button
                      onClick={() => handleRequestAction(req.id, "cancel")}
                      disabled={busyId === `req-${req.id}-cancel`}
                      className="px-4 py-2 border border-[var(--hairline-strong)] text-xs cursor-pointer"
                    >
                      Bekor qiliş
                    </button>
                  )}
                </article>
              ))
            ))}

          {tab === "completed" &&
            (completedExchanges.length === 0 ? (
              <p className="text-sm text-[var(--muted)] py-8">Hali yakunlangan almaşinuvlar yöq.</p>
            ) : (
              completedExchanges.map((ex) => {
                const amProvider = user?.id === ex.provider;
                const otherParty = amProvider ? ex.receiver_detail : ex.provider_detail;
                return (
                  <article key={ex.id} className="border-b border-[var(--hairline)] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge tone="success">{t.statuses[ex.status]}</StatusBadge>
                        <span className="font-mono text-sm text-[var(--vermilion)]">
                          {amProvider ? `+${ex.actual_minutes}` : `−${ex.actual_minutes}`} DAQ
                        </span>
                      </div>
                      <h3 className="font-display text-xl mt-2 leading-[1.16] pb-0.5">{displayUz(ex.offer_title, lang)}</h3>
                      <p className="text-xs text-[var(--muted)] mt-1">
                        {otherParty.full_name}
                        {ex.completed_at ? (
                          <>
                            {" · "}
                            <span suppressHydrationWarning>
                              {new Date(ex.completed_at).toLocaleDateString("uz-UZ")}
                            </span>
                          </>
                        ) : (
                          ""
                        )}
                      </p>
                    </div>
                    {ex.status === "completed" && !ex.has_my_review && (
                      <button
                        onClick={() => setReviewingEx(ex)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 btn-accent text-xs cursor-pointer"
                      >
                        <StarIcon className="w-4 h-4" />
                        Baho qoldiriş
                      </button>
                    )}
                    {ex.has_my_review && <span className="font-mono text-[11px] text-[var(--muted)]">Baho qoldirilgan</span>}
                  </article>
                );
              })
            ))}
        </div>
      )}

      {reviewingEx && (
        <div className="fixed inset-0 z-50 bg-[rgba(17,17,16,0.55)] flex items-center justify-center p-4">
          <div className="bg-[var(--cream)] border border-[var(--hairline)] max-w-md w-full p-6 space-y-5">
            <div>
              <h3 className="font-display text-3xl">Baho qoldiriş</h3>
              <p className="text-sm text-[var(--muted)] mt-1">{displayUz(reviewingEx.offer_title, lang)}</p>
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`cursor-pointer ${star <= rating ? "text-[var(--vermilion)]" : "text-[var(--muted)]"}`}
                  >
                    <StarIcon filled={star <= rating} className="w-7 h-7" />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Almaşinuv haqida fikringizni yozing..."
                className="field"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReviewingEx(null)} className="px-4 py-2 border text-xs cursor-pointer">
                  {t.common.cancel}
                </button>
                <button type="submit" disabled={busyId === `rev-${reviewingEx.id}`} className="px-5 py-2 btn-accent text-xs cursor-pointer">
                  {t.common.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmingEx}
        title="Yordam bajarilganini tasdiqlaysizmi?"
        description={
          confirmingEx
            ? `"${displayUz(confirmingEx.offer_title, lang)}" uçun ${
                minutesMap[confirmingEx.id] || confirmingEx.actual_minutes
              } daqiqa tasdiqlanadi. Ikkinçi tomon ham tasdiqlasa, kredit bir marta ötkaziladi.`
            : undefined
        }
        confirmLabel="Ha, tasdiqlayman"
        cancelLabel="Bekor qiliş"
        loading={!!confirmingEx && busyId === `ex-confirm-${confirmingEx.id}`}
        onCancel={() => setConfirmingEx(null)}
        onConfirm={async () => {
          if (!confirmingEx) return;
          const ex = confirmingEx;
          setConfirmingEx(null);
          await handleConfirmExchange(ex);
        }}
      />
    </div>
  );
}
