"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Link from "next/link";
import { MagneticButton } from "./MagneticButton";
import { ArrowRightIcon } from "@/components/Icons";

export function BigMoment({
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });
  const scale = useTransform(smooth, [0, 0.4, 0.7], [0.82, 1, 1.05]);
  const opacity = useTransform(smooth, [0, 0.25, 0.85, 1], [0, 1, 1, 0.4]);
  const rotate = useTransform(smooth, [0, 1], [-4, 4]);

  return (
    <section ref={ref} className="relative py-24 sm:py-32 overflow-hidden bg-[var(--fog)]">
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[700px] max-h-[700px] rounded-full bg-[var(--signal)]/15 blur-[90px]"
        animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div style={{ scale, opacity }} className="relative max-w-[1200px] mx-auto px-4 text-center">
        <motion.p
          className="text-[11px] uppercase tracking-[0.24em] text-[var(--signal)] font-semibold mb-6"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {eyebrow}
        </motion.p>

        <motion.div style={{ rotate }} className="font-brand text-[clamp(5rem,18vw,14rem)] font-extrabold leading-[0.8] text-[var(--carbon)] tracking-tight">
          60
        </motion.div>

        <h2 className="mt-6 font-display text-3xl sm:text-5xl font-bold text-[var(--carbon)] leading-[1.05] max-w-2xl mx-auto">
          {title}
        </h2>
        <p className="mt-4 text-base sm:text-lg text-[var(--smoke)] max-w-xl mx-auto font-medium">
          {subtitle}
        </p>

        <div className="mt-8 flex justify-center">
          <MagneticButton>
            <Link href={ctaHref} className="inline-flex items-center gap-2 btn-accent font-semibold text-sm px-8 py-4">
              {ctaLabel}
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </MagneticButton>
        </div>
      </motion.div>
    </section>
  );
}
