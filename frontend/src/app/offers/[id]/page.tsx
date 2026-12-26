"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { OfferItem, ReviewItem } from "@/lib/types";
import { formatMinutesToCredits, getCategoryName } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import {
  MapPinIcon,
  ShieldIcon,
  StarIcon,
  VerifiedIcon,
} from "@/components/Icons";
import { Avatar } from "@/components/Avatar";

export default function OfferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { lang, t, user, showToast, refreshUser } = useApp();
  const offerId = params?.id as string;

  const [offer, setOffer] = useState<OfferItem | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Help request form
  const [scheduledAt, setScheduledAt] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");

  useEffect(() => {
    const next = new Date(Date.now() + 24 * 3600 * 1000);
    const pad = (n: number) => String(n).padStart(2, "0");
    setScheduledAt(
      `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T${pad(next.getHours())}:${pad(next.getMinutes())}`
    );
  }, []);

  useEffect(() => {
    if (!offerId) return;
    apiFetch<OfferItem>(`/offers/${offerId}/`)
      .then((data) => {
        setOffer(data);
        return apiFetch<ReviewItem[]>(`/reviews/?user=${data.user}`).catch(() => []);
      })
      .then((revs) => setReviews(revs))
      .catch(() => setOffer(null))
      .finally(() => setLoading(false));
  }, [offerId]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!offer) return;
    setSubmitting(true);
    try {
      await apiFetch("/requests/", {
        method: "POST",
        body: JSON.stringify({
          offer: offer.id,
          scheduled_at: new Date(scheduledAt).toISOString(),
          message: message.trim(),
        }),
      });
      showToast("Yordam sörovi yuborildi! Endi yordam beruvçining tasdiğini kuting.");
      router.push("/exchanges");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik yuz berdi", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!offer) return;
    const nextStatus = offer.status === "active" ? "paused" : "active";
    try {
      const updated = await apiFetch<OfferItem>(`/offers/${offer.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setOffer(updated);
      showToast(`E'lon holati "${t.statuses[nextStatus]}" ga özgartirildi.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const handleDelete = async () => {
    if (!offer) return;
    if (!confirm("Rostdan ham uşbu e'lonni öçirmoqçimisiz?")) return;
    try {
      await apiFetch(`/offers/${offer.id}/`, { method: "DELETE" });
      showToast("E'lon öçirildi.");
      router.push("/offers");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer || !reportReason.trim()) return;
    try {
      await apiFetch("/reviews/reports/", {
        method: "POST",
        body: JSON.stringify({
          reported_user: offer.user,
          offer: offer.id,
          reason: reportReason.trim(),
        }),
      });
      setReportOpen(false);
      setReportReason("");
      showToast("Şikoyatingiz administratorga yuborildi.", "info");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-[var(--muted)]">{t.common.loading}</div>;
  }

  if (!offer) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl leading-[1.14] pb-1">E’lon topilmadi</h1>
        <Link href="/offers" className="text-sm text-[var(--vermilion)]">
          ← Barça takliflarga qaytiş
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === offer.user;
  const hasEnoughCredits = !user || user.balance_minutes >= offer.duration_minutes;
  const modeLabel =
    offer.service_mode === "online"
      ? t.common.online
      : offer.service_mode === "offline"
      ? t.common.offline
      : t.common.both;

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link href="/offers" className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--vermilion)]">
        ← {t.nav.offers}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="border border-[var(--hairline)] bg-[var(--surface-tint)] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
              <span className="text-[var(--muted)]">{getCategoryName(offer.category_detail, lang)}</span>
              <span className="text-[var(--vermilion)]">
                {offer.duration_minutes} DAQ · {formatMinutesToCredits(offer.duration_minutes)} {t.common.credits}
              </span>
              <span className="text-[var(--muted)]">{modeLabel}</span>
              {offer.status !== "active" && (
                <span className="text-rose-700">{t.statuses[offer.status]}</span>
              )}
            </div>

            <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.14] pb-1.5">
              {displayUz(offer.title, lang)}
            </h1>

            <p className="text-[var(--muted)] leading-relaxed whitespace-pre-line">
              {displayUz(offer.description, lang)}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[var(--hairline)] pt-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Hudud</div>
                <div className="text-sm mt-1 flex items-center gap-1.5">
                  <MapPinIcon className="w-4 h-4 text-[var(--vermilion)]" />
                  {displayUz(offer.location_detail?.label || "Toşkent şahri", lang)}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">Mavjud vaqtlar</div>
                <div className="text-sm mt-1">
                  {displayUz(offer.available_times || "Kelişuv asosida", lang)}
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap gap-3">
                <Link href={`/offers/${offer.id}/edit`} className="px-4 py-2 btn-accent text-xs">
                  {t.common.edit}
                </Link>
                <button
                  onClick={handleToggleStatus}
                  className="px-4 py-2 border border-[var(--hairline-strong)] text-xs cursor-pointer"
                >
                  {offer.status === "active" ? "Vaqtinça töxtatiş" : "Qayta faollaştiriş"}
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 border border-rose-300 text-rose-700 text-xs cursor-pointer"
                >
                  {t.common.delete}
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-3xl leading-[1.14] pb-1">
              Fikrlar ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Hali baholar qoldirilmagan.</p>
            ) : (
              <div>
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-4 border-b border-[var(--hairline)] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{rev.reviewer_detail.full_name}</span>
                      <div className="flex items-center gap-0.5 text-[var(--vermilion)]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <StarIcon key={i} filled={i < rev.rating} className="w-3.5 h-3.5" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[var(--muted)]">{rev.comment}</p>
                    <div className="font-mono text-[11px] text-[var(--muted)]">
                      {displayUz(rev.offer_title, lang)} ·{" "}
                      <span suppressHydrationWarning>{new Date(rev.created_at).toLocaleDateString("uz-UZ")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="border border-[var(--hairline)] bg-[var(--surface-tint)] p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <Avatar src={offer.user_detail.avatar} name={offer.user_detail.full_name} size="lg" />
              <div className="min-w-0">
                <Link
                  href={`/users/${offer.user}`}
                  className="flex items-center gap-1 truncate hover:text-[var(--vermilion)]"
                >
                  <span className="truncate">{offer.user_detail.full_name}</span>
                  {offer.user_detail.is_verified && (
                    <VerifiedIcon className="w-4 h-4 text-[var(--vermilion)] shrink-0" />
                  )}
                </Link>
                <div className="text-xs text-[var(--muted)]">{displayUz(offer.user_detail.location_label, lang)}</div>
                <div className="flex items-center gap-1 text-xs mt-0.5 font-mono">
                  <StarIcon className="w-3.5 h-3.5 text-[var(--vermilion)]" />
                  <span>
                    {offer.user_detail.rating_avg ? offer.user_detail.rating_avg.toFixed(1) : displayUz("Yangi", lang)}
                  </span>
                  <span className="text-[var(--muted)]">({offer.user_detail.reviews_count})</span>
                </div>
              </div>
            </div>

            <Link
              href={`/users/${offer.user}`}
              className="block text-center font-mono text-[11px] uppercase tracking-[0.12em] py-2.5 border border-[var(--hairline-strong)] hover:border-[var(--obsidian)]"
            >
              Töliq profil ↗
            </Link>
          </div>

          {!isOwner && offer.status === "active" && (
            <div className="border border-[var(--hairline)] bg-[var(--cream)] p-6 space-y-4 lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl leading-[1.16] pb-1">Yordam sörovi</h2>
                <span className="font-mono text-[12px] text-[var(--vermilion)]">
                  {formatMinutesToCredits(offer.duration_minutes)} {t.common.credits}
                </span>
              </div>

              {user && (
                <div className="text-xs text-[var(--muted)] border-b border-[var(--hairline)] pb-3">
                  Balans:{" "}
                  <strong className={hasEnoughCredits ? "text-[var(--obsidian)]" : "text-[var(--vermilion)]"}>
                    {user.balance_minutes} DAQ
                  </strong>
                  {" · "}kerak: <strong>{offer.duration_minutes} DAQ</strong>
                </div>
              )}

              {user && !hasEnoughCredits && (
                <div className="border border-[var(--hairline)] p-3.5 text-xs space-y-2">
                  <p>
                    Yetarli kredit yöq (mavjud: {user.balance_minutes} daq, kerak: {offer.duration_minutes} daq).
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await apiFetch("/wallet/sponsorship/", {
                          method: "POST",
                          body: JSON.stringify({ reason: "Yordam oliş uçun boşlanğiç homiylik krediti" }),
                        });
                        await refreshUser();
                        showToast("Homiylik fondidan +60 daqiqa kredit ajratildi!");
                      } catch (err: unknown) {
                        showToast(err instanceof Error ? err.message : "Xatolik", "error");
                      }
                    }}
                    className="w-full btn-accent py-2 text-xs cursor-pointer"
                  >
                    Homiylik fondidan +60 daq oliş
                  </button>
                </div>
              )}

              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                    Uçraşuv vaqti *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="field"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                    Xabar
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Salom! Qanday yordam kerakligini qisqaça yozing..."
                    className="field"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || (!!user && !hasEnoughCredits)}
                  className="w-full btn-accent disabled:opacity-50 text-sm py-3 cursor-pointer"
                >
                  {user ? (submitting ? t.common.loading : "Sörov yuboriş") : "Sörov uçun tizimga kiring"}
                </button>
              </form>

              <div className="flex items-start gap-2 text-[11px] text-[var(--muted)] pt-1">
                <ShieldIcon className="w-4 h-4 text-[var(--vermilion)] shrink-0 mt-0.5" />
                <span>
                  Kredit faqat yordam bajarilib, har ikki tomon tasdiqlagandan söng ötkaziladi.
                </span>
              </div>
            </div>
          )}

          {user && !isOwner && (
            <button
              onClick={() => setReportOpen(!reportOpen)}
              className="w-full text-xs text-[var(--muted)] hover:text-rose-700 py-2 cursor-pointer"
            >
              Şikoyat yuboriş
            </button>
          )}

          {reportOpen && (
            <form onSubmit={handleReport} className="border border-rose-200 p-4 space-y-3">
              <div className="text-xs">Şikoyat sababini yozing</div>
              <textarea
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="field"
                placeholder="Muammoni qisqaça bayon qiling..."
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setReportOpen(false)} className="text-xs px-3 py-1.5 cursor-pointer">
                  {t.common.cancel}
                </button>
                <button type="submit" className="text-xs bg-rose-700 text-white px-3.5 py-1.5 cursor-pointer">
                  Yuboriş
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
