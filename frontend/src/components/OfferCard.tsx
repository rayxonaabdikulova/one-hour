"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { OfferItem } from "@/lib/types";
import { formatMinutesToCredits, getCategoryName } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { StarIcon, VerifiedIcon } from "./Icons";

export function OfferCard({ offer }: { offer: OfferItem }) {
  const { lang, t } = useApp();

  const modeLabel =
    offer.service_mode === "online"
      ? t.common.online
      : offer.service_mode === "offline"
      ? t.common.offline
      : t.common.both;

  return (
    <Link
      href={`/offers/${offer.id}`}
      className="interactive-card group flex h-full min-h-[280px] flex-col justify-between gap-5 p-5 sm:p-6"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
            {getCategoryName(offer.category_detail, lang)}
          </span>
          <span className="font-mono text-[13px] tabular-nums text-[var(--vermilion)]">
            {offer.duration_minutes} {t.common.minutes}
          </span>
        </div>

        <div>
          <h3 className="font-display font-serif text-[1.55rem] leading-[1.18] text-[var(--obsidian)] line-clamp-2 min-h-[3.6rem] pb-0.5">
            {displayUz(offer.title, lang)}
          </h3>
          <p className="text-sm text-[var(--muted)] mt-2 line-clamp-2 leading-relaxed min-h-[2.75rem]">{displayUz(offer.description, lang)}</p>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
          <span>{displayUz(offer.location_detail?.district || "Toşkent", lang)}</span>
          <span>{modeLabel}</span>
          <span>
            {formatMinutesToCredits(offer.duration_minutes)} {t.common.credits}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--hairline)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-sm">
            <span className="truncate">{offer.user_detail?.full_name}</span>
            {offer.user_detail?.is_verified && (
              <VerifiedIcon className="w-3.5 h-3.5 text-[var(--vermilion)] shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[var(--muted)] mt-0.5">
            <StarIcon className="w-3 h-3 text-[var(--vermilion)]" />
            <span className="font-mono">
              {offer.user_detail?.rating_avg ? offer.user_detail.rating_avg.toFixed(1) : displayUz("Yangi", lang)}
            </span>
          </div>
        </div>
        <span className="text-lg text-[var(--obsidian)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
          ↗
        </span>
      </div>
    </Link>
  );
}
