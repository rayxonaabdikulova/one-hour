"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowRightIcon } from "@/components/Icons";
import { MagneticButton } from "./MagneticButton";
import { CharReveal } from "./TextReveal";

export function HeroStage({
  pilot,
  title1,
  title2,
  subtitle,
  browseLabel,
  postLabel,
  browseHref,
  postHref,
}: {
  pilot: string;
  title1: string;
  title2: string;
  subtitle: string;
  browseLabel: string;
  postLabel: string;
  browseHref: string;
  postHref: string;
  ruleHighlight?: string;
}) {
  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 90, damping: 28, mass: 0.35 });
  const imgY = useTransform(smoothY, [0, 700], [0, 160]);
  const imgScale = useTransform(smoothY, [0, 700], [1.06, 1.2]);
  const contentY = useTransform(smoothY, [0, 500], [0, 90]);
  const contentOpacity = useTransform(smoothY, [0, 420], [1, 0]);
  const veil = useTransform(smoothY, [0, 500], [0.35, 0.75]);

  return (
    <section className="relative -mt-16 min-h-[100svh] overflow-hidden text-white">
      <div className="absolute inset-0 bg-[var(--carbon)]" />

      <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
        <Image
          src="/images/hero-community.jpg"
          alt="Toşkentda özaro yordam"
          fill
          priority
          className="object-cover object-[center_28%] media-grade"
          sizes="100vw"
        />
      </motion.div>

      <motion.div
        className="absolute inset-0 bg-[var(--carbon)]"
        style={{ opacity: veil }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[rgba(14,15,16,0.88)] via-[rgba(14,15,16,0.25)] to-[rgba(14,15,16,0.45)]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[rgba(14,15,16,0.55)] via-transparent to-transparent" />

      {/* Ambient coral bloom */}
      <motion.div
        className="absolute -top-24 right-[-10%] w-[55vw] h-[55vw] rounded-full bg-[var(--signal)]/20 blur-[100px]"
        animate={{ opacity: [0.15, 0.35, 0.15], scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[100svh] flex flex-col justify-end sm:justify-center pt-28 pb-28"
      >
        <div className="max-w-3xl">
          <motion.div
            className="flex items-center gap-3 mb-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            <motion.span
              className="relative w-9 h-9 rounded-full border border-white/30 flex items-center justify-center"
              animate={{
                boxShadow: [
                  "0 0 0 0 rgba(255,80,101,0.5)",
                  "0 0 0 14px rgba(255,80,101,0)",
                  "0 0 0 0 rgba(255,80,101,0.5)",
                ],
              }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              <span className="absolute w-px h-3 bg-[var(--signal)] top-1.5 left-1/2 -translate-x-1/2 clock-hand origin-bottom" />
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" />
            </motion.span>
            <span className="text-[11px] uppercase tracking-[0.22em] text-white/70 font-semibold">
              {pilot}
            </span>
          </motion.div>

          <h1 className="font-brand text-[clamp(3.6rem,11vw,7.5rem)] font-extrabold leading-[0.82] text-white">
            <CharReveal text="BIR SOAT" delay={0.18} />
          </h1>

          <motion.div
            className="mt-5 h-[3px] w-24 rounded-full bg-[var(--signal)] origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.75, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.p
            className="mt-6 text-[clamp(1.35rem,2.8vw,2.15rem)] font-semibold leading-[1.15] max-w-xl text-white"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {title1}{" "}
            <motion.span
              className="text-[var(--signal)] inline-block"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.15 }}
            >
              {title2}
            </motion.span>
          </motion.p>

          <motion.p
            className="mt-4 text-base text-white/70 leading-relaxed max-w-lg font-medium"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            {subtitle}
          </motion.p>

          <motion.div
            className="flex flex-wrap items-center gap-3 mt-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35 }}
          >
            <MagneticButton>
              <Link
                href={browseHref}
                className="inline-flex items-center gap-2 btn-accent font-semibold text-sm px-7 py-3.5 transition-colors"
              >
                <span>{browseLabel}</span>
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ArrowRightIcon className="w-4 h-4" />
                </motion.span>
              </Link>
            </MagneticButton>
            <MagneticButton strength={0.16}>
              <Link
                href={postHref}
                className="inline-flex items-center gap-2 btn-ghost font-semibold text-sm px-7 py-3.5 transition-colors"
              >
                <span>{postLabel}</span>
              </Link>
            </MagneticButton>
          </motion.div>
        </div>
      </motion.div>

      <motion.a
        href="#explore"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/50 hover:text-white transition-colors"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.55 }}
      >
        <span>Scroll</span>
        <motion.span
          className="w-px h-10 bg-[var(--signal)] origin-top"
          animate={{ scaleY: [1, 0.3, 1], opacity: [0.9, 0.15, 0.9] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.a>
    </section>
  );
}
