"use client";

import React from "react";
import { motion } from "framer-motion";
import { TextReveal } from "./TextReveal";

type Step = {
  icon: React.ReactNode;
  title: string;
  desc: string;
};

export function StoryChapters({
  eyebrow,
  title,
  subtitle,
  steps,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: Step[];
}) {
  return (
    <section className="mt-0 relative overflow-hidden bg-[var(--carbon)] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,80,101,0.16),transparent_55%)]" />

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] text-[var(--signal)] mb-4 font-semibold bg-[rgba(255,80,101,0.12)]">
                {eyebrow}
              </span>
              <TextReveal
                as="h2"
                text={title}
                className="font-display text-4xl sm:text-[48px] font-bold tracking-tight leading-[1.05]"
              />
              <p className="text-base text-white/55 mt-4 max-w-md font-medium">{subtitle}</p>
              <motion.div
                className="mt-8 h-1 w-40 rounded-full bg-[var(--signal)] origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </motion.div>
          </div>

          <div className="relative space-y-5 pl-2">
            <div className="absolute left-[1.35rem] top-3 bottom-3 w-px bg-white/10 hidden sm:block" />

            {steps.map((step, idx) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: 50, filter: "blur(6px)" }}
                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.45 }}
                transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.04 }}
                className="relative"
              >
                <motion.div
                  className="rounded-[24px] border border-white/10 bg-white/[0.04] p-5 sm:p-6"
                  whileHover={{ backgroundColor: "rgba(255,255,255,0.08)", y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  <div className="flex items-start gap-4">
                    <motion.div
                      className="w-10 h-10 rounded-full bg-[var(--signal)] text-white flex items-center justify-center text-sm font-bold shrink-0"
                      whileInView={{ scale: [0.6, 1.15, 1], rotate: [0, -8, 0] }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                    >
                      {idx + 1}
                    </motion.div>
                    <div>
                      <div className="flex items-center gap-2 text-[var(--signal)] mb-2">{step.icon}</div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight">{step.title}</h3>
                      <p className="text-sm text-white/55 leading-relaxed mt-2 font-medium">{step.desc}</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
