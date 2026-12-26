"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { CategoryItem } from "@/lib/types";
import { getCategoryName } from "@/locales/translations";
import { CategoryIcon } from "@/components/Icons";
import { Lang } from "@/lib/types";

const VISUALS = [
  "/images/community-exchange.jpg",
  "/images/community-calm.jpg",
  "/images/still-watch.jpg",
  "/images/fog-sage.jpg",
  "/images/paper-sage.jpg",
  "/images/time-bank-still.jpg",
  "/images/hero-hovli.jpg",
  "/images/atmosphere-silk.jpg",
];

export function FloatingNav({
  categories,
  lang,
  loading,
  offersLabel,
}: {
  categories: CategoryItem[];
  lang: Lang;
  loading: boolean;
  offersLabel: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 22, mass: 0.5 });
  const y = useSpring(my, { stiffness: 180, damping: 22, mass: 0.5 });

  const onMove = (e: React.MouseEvent, idx: number) => {
    const box = wrapRef.current?.getBoundingClientRect();
    if (!box) return;
    setActive(idx);
    setVisible(true);
    mx.set(e.clientX - box.left - 110);
    my.set(e.clientY - box.top - 150);
  };

  return (
    <div
      ref={wrapRef}
      className="relative rounded-[24px] border border-[var(--line)] bg-white overflow-hidden shadow-[var(--shadow-card)]"
      onMouseLeave={() => setVisible(false)}
    >
      <AnimatePresence>
        {visible && active !== null && (
          <motion.div
            className="pointer-events-none absolute z-30 hidden lg:block w-[220px] h-[300px] rounded-[24px] overflow-hidden border border-white/50 shadow-[0_20px_50px_rgba(14,15,16,0.28)]"
            style={{ left: x, top: y }}
            initial={{ opacity: 0, scale: 0.82, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.9, rotate: 4 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
          >
            <Image
              src={VISUALS[active % VISUALS.length]}
              alt=""
              fill
              className="object-cover"
              sizes="220px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <motion.div
                className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center text-xs mb-3 backdrop-blur-md bg-white/10"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                View
              </motion.div>
              <div className="font-display text-lg font-semibold leading-tight">
                {categories[active] ? getCategoryName(categories[active], lang) : ""}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="divide-y divide-[var(--line)]">
        {categories.length === 0 ? (
          <div className="px-8 py-14 text-sm text-[var(--ink-muted)]">
            {loading ? "Kategoriyalar yuklanmoqda..." : "Hozirça kategoriya yöq."}
          </div>
        ) : (
          categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: idx * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                href={`/offers?category=${cat.id}`}
                onMouseEnter={(e) => onMove(e, idx)}
                onMouseMove={(e) => onMove(e, idx)}
                className="group flex items-center justify-between gap-4 px-5 sm:px-8 py-5 sm:py-6 hover:bg-[var(--fog)] transition-colors"
              >
                <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                  <motion.span
                    className="font-brand text-sm text-[var(--ink-muted)] w-8"
                    animate={active === idx ? { color: "#ff5065", x: 4 } : { color: "#7a7b7c", x: 0 }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </motion.span>
                  <motion.div
                    className="w-11 h-11 rounded-full bg-[var(--fog)] text-[var(--ink)] flex items-center justify-center shrink-0"
                    whileHover={{ backgroundColor: "#ff5065", color: "#ffffff", scale: 1.08 }}
                    animate={
                      active === idx
                        ? { backgroundColor: "#ff5065", color: "#ffffff", scale: 1.06 }
                        : { backgroundColor: "#f4f4f8", color: "#0e0f10", scale: 1 }
                    }
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  >
                    <CategoryIcon icon={cat.icon} className="w-5 h-5" />
                  </motion.div>
                  <div className="min-w-0">
                    <div className="font-display text-xl sm:text-2xl font-semibold text-[var(--ink)] truncate group-hover:translate-x-1 transition-transform">
                      {getCategoryName(cat, lang)}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                      {cat.offers_count ?? 0} {offersLabel}
                    </div>
                  </div>
                </div>
                <motion.span
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)] shrink-0"
                  animate={active === idx ? { x: 8, color: "#ff5065" } : { x: 0, color: "#7a7b7c" }}
                >
                  Ochish →
                </motion.span>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
