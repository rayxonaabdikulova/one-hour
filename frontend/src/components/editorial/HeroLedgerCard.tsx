"use client";

import React from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroLedgerCard() {
  const { lang } = useApp();

  const copy =
    lang === "ru"
      ? {
          kicker: "BIR SOAT · TIME LEDGER",
          live: "Живой обмен",
          from: "Мадина",
          to: "Жасур",
          skill: "Английский язык",
          bonus: "starter_bonus: +60 daq",
          ruleLabel: "Правило",
          rule: "1 SOAT = 1 KREDIT",
        }
      : lang === "en"
        ? {
            kicker: "BIR SOAT · TIME LEDGER",
            live: "Live exchange",
            from: "Madina",
            to: "Jasur",
            skill: "English conversation",
            bonus: "starter_bonus: +60 daq",
            ruleLabel: "Rule",
            rule: "1 SOAT = 1 KREDIT",
          }
        : {
            kicker: "BIR SOAT · TIME LEDGER",
            live: "Jonli almaşinuv",
            from: "Madina",
            to: "Jasur",
            skill: "Ingliz tili",
            bonus: "starter_bonus: +60 daq",
            ruleLabel: "Qoida",
            rule: "1 SOAT = 1 KREDIT",
          };

  return (
    <motion.div
      className="relative w-full max-w-[420px] mx-auto lg:ml-auto lg:mr-0"
      initial={{ opacity: 0, y: 36, rotate: 4 }}
      animate={{ opacity: 1, y: 0, rotate: -3.5 }}
      transition={{ delay: 0.55, duration: 0.9, ease }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 translate-x-4 translate-y-5 rotate-[6deg] bg-[var(--surface-tint)] border border-[var(--hairline)]"
        animate={{ y: [20, 12, 20] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.article
        className="relative bg-[var(--obsidian)] text-[var(--cream)] border border-[rgba(244,241,234,0.16)] p-6 sm:p-7 shadow-[0_28px_60px_rgba(17,17,16,0.18)]"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--cream)]/45">
            {copy.kicker}
          </p>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vermilion)]">
            <span className="w-1.5 h-1.5 bg-[var(--vermilion)] animate-pulse" />
            {copy.live}
          </span>
        </div>

        <p className="font-display text-[1.85rem] leading-[1.16] mt-6 pb-1">
          {copy.from} <span className="text-[var(--vermilion)]">→</span> {copy.to}
        </p>
        <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.16em] text-[var(--cream)]/55">
          60 DAQ · {copy.skill}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cream)]/40">
              starter_bonus
            </p>
            <p className="font-mono text-xl mt-1 text-[var(--vermilion)] tabular-nums">+60 daq</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--cream)]/40">{copy.ruleLabel}</p>
            <p className="font-mono text-sm mt-2 tracking-[0.08em]">{copy.rule}</p>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
