"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";

export function Footer() {
  const { t, lang } = useApp();
  const slogan =
    lang === "ru"
      ? { italic: "Временем", rest: " помогай." }
      : lang === "en"
        ? { italic: "time", rest: " — help with it." }
        : { italic: "Vaqt", rest: " bilan yordam ber." };
  const rules =
    lang === "ru"
      ? [
          "18+ самостоятельные пользователи",
          "Без двухстороннего подтверждения кредит не переводится",
          "Атомарные транзакции и защита idempotency",
          "Ташкент, Узбекистан",
        ]
      : lang === "en"
        ? [
            "Independent members 18+",
            "Credits move only after dual confirmation",
            "Atomic transactions and idempotency protection",
            "Tashkent, Uzbekistan",
          ]
        : [
            "18+ mustaqil foydalanuvçilar",
            "Ikki tomonlama tasdiqsiz kredit ötkazilmaydi",
            "Atomar tranzaksiyalar va idempotency himoyasi",
            "Toşkent şahri, Özbekiston",
          ];

  return (
    <footer className="relative overflow-hidden bg-[var(--obsidian)] text-[var(--cream)]/70">
      <div
        aria-hidden="true"
        className="watermark pointer-events-none select-none absolute bottom-0 left-0 right-0 z-0 text-center text-[22vw] leading-none whitespace-nowrap text-white/[0.035]"
      >
        BIR SOAT
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 sm:pb-36">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-white/10 pb-12">
          <div className="md:col-span-5 space-y-4">
            <p className="font-display text-4xl sm:text-5xl text-[var(--cream)] leading-[1.14] pb-1.5">
              {lang === "en" ? (
                <>
                  Help with <span className="font-italic">{slogan.italic}</span>
                  {slogan.rest}
                </>
              ) : (
                <>
                  <span className="font-italic">{slogan.italic}</span>
                  {slogan.rest}
                </>
              )}
            </p>
            <p className="text-sm max-w-md leading-relaxed">{t.common.notMoneyNote}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--vermilion)]">
              {t.hero.ruleHighlight}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--cream)]">
              {lang === "ru" ? "Платформа" : lang === "en" ? "Platform" : "Platforma"}
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <Link href="/offers" className="hover:text-[var(--vermilion)]">
                {t.nav.offers}
              </Link>
              <Link href="/offers/new" className="hover:text-[var(--vermilion)]">
                {t.nav.createOffer}
              </Link>
              <Link href="/exchanges" className="hover:text-[var(--vermilion)]">
                {t.nav.exchanges}
              </Link>
              <Link href="/wallet" className="hover:text-[var(--vermilion)]">
                {t.nav.wallet}
              </Link>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--cream)]">
              {lang === "ru" ? "Правила" : lang === "en" ? "Rules" : "Qoidalar"}
            </div>
            <ul className="text-xs space-y-2 leading-relaxed">
              {rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--cream)]/35">
          <span suppressHydrationWarning>© {new Date().getFullYear()} BIR SOAT</span>
          <span>Özbek · Русский · English</span>
        </div>
      </div>
    </footer>
  );
}
