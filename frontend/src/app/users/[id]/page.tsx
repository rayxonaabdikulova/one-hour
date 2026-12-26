"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { OfferItem, PublicUserDetail, ReviewItem } from "@/lib/types";
import { getSkillName } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { OfferCard } from "@/components/OfferCard";
import { Avatar } from "@/components/Avatar";
import { MapPinIcon, StarIcon, VerifiedIcon } from "@/components/Icons";

export default function PublicProfilePage() {
  const params = useParams();
  const { lang, t } = useApp();
  const userId = params?.id as string;

  const [profileUser, setProfileUser] = useState<PublicUserDetail | null>(null);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    Promise.all([
      apiFetch<PublicUserDetail>(`/auth/users/${userId}/`),
      apiFetch<OfferItem[]>(`/offers/?user=${userId}`).catch(() => []),
      apiFetch<ReviewItem[]>(`/reviews/?user=${userId}`).catch(() => []),
    ])
      .then(([u, o, r]) => {
        setProfileUser(u);
        setOffers(o);
        setReviews(r);
      })
      .catch(() => setProfileUser(null))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-[var(--muted)]">
        {t.common.loading}
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl leading-[1.14] pb-1 text-[var(--obsidian)]">
          Foydalanuvçi topilmadi
        </h1>
        <Link
          href="/offers"
          className="text-sm font-bold text-[var(--vermilion)] hover:underline"
        >
          ← Takliflarga qaytiş
        </Link>
      </div>
    );
  }

  const name =
    profileUser.profile?.full_name || "Foydalanuvçi";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[var(--cream)] border border-[var(--hairline)] p-7 sm:p-9 flex flex-col sm:flex-row gap-6">
        <Avatar
          src={profileUser.profile?.avatar}
          name={name}
          size="xl"
          className="w-24 h-24 text-3xl"
        />
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-3xl sm:text-4xl leading-[1.14] pb-1 text-[var(--obsidian)]">
              {name}
            </h1>
            {profileUser.profile?.is_verified && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-[var(--surface-tint)] text-[var(--obsidian)] px-2.5 py-1 border border-[var(--hairline)]">
                <VerifiedIcon className="w-3.5 h-3.5 text-[var(--vermilion)]" />{" "}
                {t.common.verified}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 flex-wrap text-sm text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="w-4 h-4 text-[var(--vermilion)]" />
              {displayUz(profileUser.profile?.location_detail?.label || "Toşkent şahri", lang)}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[var(--obsidian)]">
              <StarIcon className="w-4 h-4 text-[var(--vermilion)]" />
              {profileUser.rating_avg
                ? profileUser.rating_avg.toFixed(1)
                : displayUz("Yangi", lang)}
              <span className="font-normal text-[var(--muted)]">
                ({profileUser.reviews_count} baho)
              </span>
            </span>
            <span className="font-semibold text-[var(--obsidian)]">
              {profileUser.completed_exchanges_count} ta yakunlangan almaşinuv
            </span>
          </div>

          {profileUser.profile?.bio && (
            <p className="text-[var(--obsidian)] leading-relaxed text-sm sm:text-base">
              {displayUz(profileUser.profile.bio, lang)}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {profileUser.skills.map((us) => (
              <span
                key={us.id}
                className="text-xs font-semibold bg-[var(--surface-tint)] border border-[var(--hairline)] text-[var(--obsidian)] px-3 py-1.5 "
              >
                {getSkillName(us.skill_detail, lang)} •{" "}
                {t.proficiency[us.proficiency]}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl leading-[1.16] pb-1 text-[var(--obsidian)]">
          Faol takliflar ({offers.length})
        </h2>
        {offers.length === 0 ? (
          <div className="bg-[var(--cream)] border border-[var(--hairline)] p-8 text-center text-sm text-[var(--muted)]">
            Hozirça faol takliflar yöq.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {offers.map((o) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-2xl leading-[1.16] pb-1 text-[var(--obsidian)]">
          Baholar va izohlar ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <div className="bg-[var(--cream)] border border-[var(--hairline)] p-8 text-center text-sm text-[var(--muted)]">
            Hali baholar yöq.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[var(--cream)] border border-[var(--hairline)] p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--obsidian)]">
                    {rev.reviewer_detail.full_name}
                  </span>
                  <div className="flex items-center gap-0.5 text-[var(--vermilion)]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        filled={i < rev.rating}
                        className="w-4 h-4"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[var(--muted)]">{rev.comment}</p>
                <div className="text-[11px] text-[var(--muted)]">
                  {displayUz(rev.offer_title, lang)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
