"use client";

import React from "react";
import { motion } from "framer-motion";

export function TimeCard({
  minutes,
  creditsLabel,
  starterLabel,
  earned,
  spent,
  holder,
}: {
  minutes: number;
  creditsLabel: string;
  starterLabel?: string;
  earned: number;
  spent: number;
  holder?: string;
}) {
  return (
    <motion.article
      className="relative overflow-hidden bg-[var(--obsidian)] text-[var(--cream)] border border-[rgba(244,241,234,0.14)] p-7 sm:p-9"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--cream)]/45">
            BIR SOAT · TIME LEDGER
          </p>
          <p className="mt-2 text-sm text-[var(--cream)]/70">{holder || "A’zo"}</p>
        </div>
        {starterLabel && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] border border-[var(--vermilion)] text-[var(--vermilion)] px-2.5 py-1">
            {starterLabel}
          </span>
        )}
      </div>

      <div className="mt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--cream)]/40">Mavjud balans</p>
        <p className="font-mono text-[clamp(3.4rem,8vw,5.6rem)] leading-none mt-2 tabular-nums">
          {minutes}
          <span className="text-[0.28em] ml-2 tracking-[0.16em] text-[var(--vermilion)]">DAQ</span>
        </p>
        <p className="mt-3 text-sm text-[var(--cream)]/55">{creditsLabel}</p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--cream)]/40">Kirim</p>
          <p className="font-mono text-2xl mt-1 text-[var(--vermilion)]">+{earned} DAQ</p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--cream)]/40">Çiqim</p>
          <p className="font-mono text-2xl mt-1">−{spent} DAQ</p>
        </div>
      </div>
    </motion.article>
  );
}
