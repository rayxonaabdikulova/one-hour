"use client";

import React, { useRef } from "react";
import { motion, useMotionValue } from "framer-motion";
import { OfferItem } from "@/lib/types";
import { OfferCard } from "@/components/OfferCard";
import { OfferCardSkeleton } from "@/components/ui";

export function InteractiveCarousel({
  offers,
  loading,
  emptyText,
}: {
  offers: OfferItem[];
  loading: boolean;
  emptyText: string;
}) {
  const constraintsRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <OfferCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="surface-panel rounded-[24px] border border-dashed border-[var(--line)] p-10 text-center text-sm text-[var(--ink-muted)]">
          {emptyText}
        </div>
      </div>
    );
  }

  return (
    <div ref={constraintsRef} className="relative overflow-hidden">
      <motion.div
        className="flex gap-5 px-4 sm:px-6 lg:px-[max(1rem,calc((100vw-75rem)/2+1rem))] pb-6 cursor-grab active:cursor-grabbing"
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -Math.max(0, offers.length * 280), right: 0 }}
        dragElastic={0.12}
      >
        {offers.map((offer, idx) => (
          <motion.div
            key={offer.id}
            className="shrink-0 w-[85vw] sm:w-[380px]"
            initial={{ opacity: 0, y: 50, rotate: idx % 2 === 0 ? -2.5 : 2.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: "spring", stiffness: 110, damping: 16, delay: (idx % 4) * 0.07 }}
            whileHover={{ y: -12, scale: 1.025 }}
          >
            <OfferCard offer={offer} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
