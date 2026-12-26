"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { CategoryItem, LocationItem, OfferItem } from "@/lib/types";
import { getCategoryName } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { OfferCard } from "@/components/OfferCard";
import { TashkentMap } from "@/components/TashkentMap";
import { EmptyState, OfferCardSkeleton, PageHeader } from "@/components/ui";

function OffersContent() {
  const searchParams = useSearchParams();
  const { lang, t, user } = useApp();

  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [serviceMode, setServiceMode] = useState(searchParams.get("service_mode") || "");
  const [ordering, setOrdering] = useState("-created_at");
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<CategoryItem[]>("/skills/categories/").catch(() => []),
      apiFetch<LocationItem[]>("/profiles/locations/").catch(() => []),
    ]).then(([cats, locs]) => {
      setCategories(cats);
      setLocations(locs);
    });
  }, []);

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (location) params.set("location", location);
    if (serviceMode) params.set("service_mode", serviceMode);
    if (ordering) params.set("ordering", ordering);

    try {
      const data = await apiFetch<OfferItem[]>(`/offers/?${params.toString()}`);
      setOffers(data);
    } catch {
      setOffers([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, location, serviceMode, ordering]);

  useEffect(() => {
    const timer = setTimeout(fetchOffers, 180);
    return () => clearTimeout(timer);
  }, [fetchOffers]);

  const hasFilters = !!(search || category || location || serviceMode);
  const selectedDistrict = useMemo(
    () => locations.find((l) => String(l.id) === location)?.district || "",
    [locations, location]
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setLocation("");
    setServiceMode("");
    setOrdering("-created_at");
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="border border-[var(--hairline)] bg-[var(--surface-tint)] p-5 text-sm text-[var(--muted)] space-y-1">
        <p className="font-medium text-[var(--obsidian)]">Kimdir kimdirga qanday dars ötadi</p>
        <p>E’lonni tanlang, uçraşuv vaqtini belgilang va sörov yuboring. Yordam beruvçi qabul qilgaç, dars yoki yordam boshlanadi. Yakunda ikkala tomon tasdiqlaydi.</p>
      </div>

      <PageHeader
        eyebrow={t.tashkentPilot}
        title={t.nav.offers}
        subtitle={`${t.hero.ruleHighlight} · ${
          loading
            ? "..."
            : lang === "ru"
              ? `${offers.length} результат`
              : lang === "en"
                ? `${offers.length} result${offers.length === 1 ? "" : "s"}`
                : `${offers.length} ta natija`
        }${
          selectedDistrict ? ` · ${displayUz(selectedDistrict, lang)}` : ""
        }`}
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className="px-4 py-2.5 border border-[var(--hairline-strong)] text-[12px] uppercase tracking-[0.1em] cursor-pointer"
            >
              {showMap
                ? lang === "ru"
                  ? "Скрыть карту"
                  : lang === "en"
                    ? "Hide map"
                    : "Xaritani yopiş"
                : lang === "ru"
                  ? "Карта"
                  : lang === "en"
                    ? "Map"
                    : "Xarita"}
            </button>
            <Link href={user ? "/offers/new" : "/login"} className="btn-accent px-5 py-2.5 text-[12px] uppercase tracking-[0.1em]">
              {t.nav.createOffer}
            </Link>
          </>
        }
      />

      {showMap && (
        <div className="animate-fade-up border border-[var(--hairline)]">
          <TashkentMap
            locations={locations}
            selectedLocationId={location}
            onSelectLocation={(id) => setLocation(id)}
          />
        </div>
      )}

      <div className="md:sticky md:top-16 md:z-20 bg-[var(--cream)]/95 backdrop-blur-md border-b border-[var(--hairline)] py-3 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {lang === "ru" ? "Поиск" : lang === "en" ? "Search" : "Qidiruv"}
            </label>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              aria-label="Qidiruv"
              className="field"
            />
          </div>
          <div className="md:col-span-3">
            <label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {lang === "ru" ? "Категория" : lang === "en" ? "Category" : "Kategoriya"}
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="field bg-transparent" aria-label={t.common.allCategories}>
              <option value="">{t.common.allCategories}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryName(cat, lang)}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {lang === "ru" ? "Район" : lang === "en" ? "District" : "Tuman"}
            </label>
            <select value={location} onChange={(e) => setLocation(e.target.value)} className="field bg-transparent" aria-label={t.common.allDistricts}>
              <option value="">{t.common.allDistricts}</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {displayUz(loc.district, lang)}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {lang === "ru" ? "Формат" : lang === "en" ? "Format" : "Format"}
            </label>
            <select value={serviceMode} onChange={(e) => setServiceMode(e.target.value)} className="field bg-transparent" aria-label={t.common.allModes}>
              <option value="">{t.common.allModes}</option>
              <option value="online">{t.common.online}</option>
              <option value="offline">{t.common.offline}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {lang === "ru" ? "Сортировка" : lang === "en" ? "Sort" : "Saralaş"}
            </label>
            <select value={ordering} onChange={(e) => setOrdering(e.target.value)} className="field bg-transparent" aria-label="Saralaş">
              <option value="-created_at">{t.common.newest}</option>
              <option value="duration_minutes">{t.common.shortest}</option>
              <option value="-duration_minutes">{t.common.longest}</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <button type="button" onClick={clearFilters} className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vermilion)] cursor-pointer">
            {lang === "ru" ? "Сбросить фильтры" : lang === "en" ? "Clear filters" : "Filtrlarni tozalaş"}
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <OfferCardSkeleton key={i} />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          title={t.common.noResults}
          description="Boşqa qidiruv sözini sinab köring yoki özingizning yordam taklifingizni joylaştiring."
          actionLabel={
            hasFilters
              ? lang === "ru"
                ? "Сбросить фильтры"
                : lang === "en"
                  ? "Clear filters"
                  : "Filtrlarni tozalaş"
              : t.nav.createOffer
          }
          actionHref={hasFilters ? undefined : user ? "/offers/new" : "/login"}
          onAction={hasFilters ? clearFilters : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx, 8) * 0.04, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <OfferCard offer={offer} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OffersPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <OfferCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <OffersContent />
    </Suspense>
  );
}
