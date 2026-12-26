"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { CategoryItem, LocationItem, OfferItem } from "@/lib/types";
import {
  formatMinutesToCredits,
  getCategoryName,
} from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { ClockIcon } from "@/components/Icons";

export default function EditOfferPage() {
  const params = useParams();
  const router = useRouter();
  const offerId = params?.id as string;
  const { lang, t, user, showToast } = useApp();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [serviceMode, setServiceMode] = useState<"online" | "offline" | "both">(
    "both",
  );
  const [availableTimes, setAvailableTimes] = useState("");
  const [status, setStatus] = useState<"active" | "paused" | "closed">(
    "active",
  );

  useEffect(() => {
    Promise.all([
      apiFetch<OfferItem>(`/offers/${offerId}/`),
      apiFetch<CategoryItem[]>("/skills/categories/").catch(() => []),
      apiFetch<LocationItem[]>("/profiles/locations/").catch(() => []),
    ])
      .then(([offer, cats, locs]) => {
        setCategories(cats);
        setLocations(locs);
        setTitle(offer.title);
        setDescription(offer.description);
        setCategoryId(String(offer.category));
        setLocationId(offer.location ? String(offer.location) : "");
        setDurationMinutes(offer.duration_minutes);
        setServiceMode(offer.service_mode);
        setAvailableTimes(offer.available_times || "");
        setStatus(offer.status);
      })
      .catch(() => setError("E'lon topilmadi"))
      .finally(() => setLoading(false));
  }, [offerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiFetch<OfferItem>(`/offers/${offerId}/`, {
        method: "PATCH",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category: Number(categoryId),
          location: locationId ? Number(locationId) : null,
          duration_minutes: Number(durationMinutes),
          service_mode: serviceMode,
          available_times: availableTimes.trim(),
          status,
        }),
      });
      showToast("E'lon muvaffaqiyatli yangilandi!");
      router.push(`/offers/${offerId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Yangilaşda xatolik");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-sm text-[var(--muted)]">
        {t.common.loading}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-medium text-[var(--obsidian)]">
          Tahrirlaş uçun tizimga kiring
        </h1>
        <Link
          href="/login"
          className="inline-block bg-[var(--vermilion)] text-white font-bold text-sm px-6 py-3 "
        >
          {t.nav.login}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-[var(--cream)] border border-[var(--hairline)] p-7 sm:p-9 space-y-6">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--vermilion)]">
            BIR SOAT · Tahrirlaş
          </span>
          <h1 className="font-display text-3xl sm:text-4xl text-[var(--obsidian)] mt-1">
            E’lonni tahrirlaş
          </h1>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Sarlavha *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[var(--vermilion)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Kategoriya *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryName(cat, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Toşkent tumani
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value="">Tanlanmagan</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {displayUz(loc.label, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Davomiyligi
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value={30}>30 daqiqa (0.5 kredit)</option>
                <option value={45}>45 daqiqa (0.75 kredit)</option>
                <option value={60}>60 daqiqa (1.0 kredit)</option>
                <option value={90}>90 daqiqa (1.5 kredit)</option>
                <option value={120}>120 daqiqa (2.0 kredit)</option>
              </select>
              <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--vermilion)]">
                <ClockIcon className="w-3.5 h-3.5" />
                <span>= {formatMinutesToCredits(durationMinutes)} kredit</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Holat
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "active" | "paused" | "closed")
                }
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value="active">{t.statuses.active}</option>
                <option value="paused">{t.statuses.paused}</option>
                <option value="closed">{t.statuses.closed}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Yordam formati
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["online", "offline", "both"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setServiceMode(m)}
                  className={`py-2.5 px-2 text-xs font-bold border transition-all cursor-pointer ${
                    serviceMode === m
                      ? "bg-[var(--vermilion)] text-white border-[var(--vermilion)]"
                      : "bg-[var(--cream)] text-[var(--muted)] border-[var(--hairline-strong)] hover:border-[var(--vermilion)]"
                  }`}
                >
                  {m === "online"
                    ? t.common.online
                    : m === "offline"
                      ? t.common.offline
                      : t.common.both}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Mavjud vaqtlar
            </label>
            <input
              type="text"
              value={availableTimes}
              onChange={(e) => setAvailableTimes(e.target.value)}
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Tavsif *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href={`/offers/${offerId}`}
              className="px-5 py-2.5 border border-[var(--hairline-strong)] text-sm font-bold text-[var(--obsidian)] hover:bg-[var(--surface-tint)]"
            >
              {t.common.cancel}
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] disabled:opacity-60 text-white font-bold text-sm px-6 py-2.5 cursor-pointer"
            >
              {submitting ? t.common.loading : t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
