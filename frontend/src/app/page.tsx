"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { CategoryItem, OfferItem, PublicStats } from "@/lib/types";
import { OfferCard } from "@/components/OfferCard";
import { OfferCardSkeleton } from "@/components/ui";
import { EditorialButton } from "@/components/editorial/EditorialButton";
import { MarqueeTicker } from "@/components/editorial/MarqueeTicker";
import { RevealText, RevealOnView } from "@/components/editorial/RevealText";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { HeroLedgerCard } from "@/components/editorial/HeroLedgerCard";

const ease = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const router = useRouter();
  const { lang, t, user } = useApp();
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 80]);
  const heroOpacity = useTransform(scrollY, [0, 420], [1, 0.35]);

  useEffect(() => {
    Promise.all([
      apiFetch<PublicStats>("/auth/stats/").catch(() => null),
      apiFetch<CategoryItem[]>("/skills/categories/").catch(() => []),
      apiFetch<OfferItem[]>("/offers/?ordering=-created_at").catch(() => []),
    ]).then(([s, , offs]) => {
      setStats(s);
      setOffers(offs.slice(0, 6));
      setLoading(false);
    });
  }, []);

  const ticker = useMemo(
    () => [
      "MADINA · +60 DAQ · INGLIZ TILI",
      "JASUR · −45 DAQ · VELOSIPED TA'MIRI",
      "AZIZ · +90 DAQ · PYTHON",
      "1 SOAT = 1 KREDIT",
      t.hero.ruleHighlight.toUpperCase(),
      "PUL YÖQ · IŞONÇ VA VAQT BOR",
    ],
    [t.hero.ruleHighlight]
  );

  const philosophy =
    lang === "ru"
      ? { a: "Денег нет.", b: "Есть доверие и время." }
      : lang === "en"
      ? { a: "No money.", b: "Trust and time remain." }
      : { a: "Pul yöq.", b: "Işonç va Vaqt bor." };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/offers?search=${encodeURIComponent(q)}` : "/offers");
  };

  const steps = [
    { n: "01", title: t.howItWorks.step1Title.replace(/^\d+\.\s*/, ""), desc: t.howItWorks.step1Desc },
    { n: "02", title: t.howItWorks.step2Title.replace(/^\d+\.\s*/, ""), desc: t.howItWorks.step2Desc },
    { n: "03", title: t.howItWorks.step3Title.replace(/^\d+\.\s*/, ""), desc: t.howItWorks.step3Desc },
    { n: "04", title: t.howItWorks.step4Title.replace(/^\d+\.\s*/, ""), desc: t.howItWorks.step4Desc },
  ];

  return (
    <div className="overflow-x-hidden bg-[var(--cream)]">
      {/* HERO */}
      <section className="relative min-h-[calc(100svh-72px)] overflow-hidden flex items-center">
        <div className="absolute inset-0 hero-mesh" />
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 pt-8 pb-10 lg:pt-10 lg:pb-12"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--muted)] mb-5">
              {t.tashkentPilot}
            </p>

            <RevealText
              as="h1"
              text={lang === "en" ? "Help with time. Receive help with time." : lang === "ru" ? "Помогай временем. Получай помощь временем." : "Vaqt bilan yordam ber. Vaqt bilan yordam ol."}
              italicWords={lang === "en" ? ["time"] : lang === "ru" ? ["временем"] : ["Vaqt"]}
              className="hero-title font-display font-serif max-w-[16ch] text-[clamp(2.8rem,5vw,4.8rem)] text-[var(--obsidian)]"
              delay={0.08}
            />

            <motion.p
              className="mt-4 max-w-xl text-[15px] sm:text-base text-[var(--muted)] leading-relaxed"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.7, ease }}
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              className="mt-5 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.05, duration: 0.65, ease }}
            >
              <EditorialButton href="/offers" magnetic>
                {t.hero.browseAll}
              </EditorialButton>
              <EditorialButton href={user ? "/offers/new" : "/register"} variant="line">
                {t.hero.postOffer}
              </EditorialButton>
            </motion.div>

            <motion.form
              onSubmit={handleSearch}
              className="mt-5 flex items-end gap-4 border-b border-[var(--hairline-strong)] pb-3 max-w-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent pr-4 text-sm placeholder:text-[var(--muted)] focus:outline-none"
              />
              <button type="submit" className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--vermilion)] cursor-pointer">
                {t.hero.searchBtn} →
              </button>
            </motion.form>
          </div>

          <div className="lg:col-span-5 lg:self-center">
            <HeroLedgerCard />
          </div>
        </motion.div>
      </section>

      <MarqueeTicker items={ticker} />

      {/* STATS — editorial, not 3 icon boxes */}
      <section className="bg-[var(--cream)] py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-10">
          {[
            { value: stats?.users_count, label: t.stats.users },
            { value: stats?.active_offers_count, label: t.stats.offers },
            { value: stats?.completed_exchanges_count, label: t.stats.exchanges },
            { value: stats?.total_hours_shared, label: t.stats.hours },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.6, ease }}
            >
              <div className="stat-rule mb-4" />
              <div className="font-mono text-4xl sm:text-5xl tabular-nums leading-none">
                {item.value ?? "—"}
              </div>
              <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="bg-[var(--obsidian)] text-[var(--cream)] py-24 sm:py-32">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--vermilion)] mb-8">
            {lang === "ru" ? "Философия" : lang === "en" ? "Philosophy" : "Falsafa"}
          </p>
          <RevealOnView
            as="h2"
            text={`${philosophy.a} ${philosophy.b}`}
            italicWords={lang === "en" ? ["time"] : lang === "ru" ? ["время"] : ["vaqt"]}
            className="font-display text-[clamp(2.6rem,7vw,6rem)] leading-[1.14] max-w-[16ch]"
          />
          <p className="mt-8 max-w-xl text-[var(--cream)]/55 leading-relaxed">
            {t.common.notMoneyNote}
          </p>
          <div className="mt-12 grid md:grid-cols-[1fr_1.4fr] gap-8 border-t border-white/10 pt-10">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[var(--vermilion)]">
              60 DAQ = 1 KREDIT
            </p>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                { t: t.zeroCredit.m1Title, d: t.zeroCredit.m1Desc },
                { t: t.zeroCredit.m2Title, d: t.zeroCredit.m2Desc },
                { t: t.zeroCredit.m3Title, d: t.zeroCredit.m3Desc },
              ].map((m) => (
                <div key={m.t} className="border-t border-white/10 pt-4">
                  <h3 className="font-display text-xl">{m.t}</h3>
                  <p className="text-sm text-[var(--cream)]/50 mt-2 leading-relaxed">{m.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4-STEP TIMELINE */}
      <section className="bg-[var(--obsidian)] text-[var(--cream)] pb-24 sm:pb-32">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-[0.85fr_1.15fr] gap-12">
            <div className="lg:sticky lg:top-28 lg:self-start mb-12 lg:mb-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--vermilion)]">
                {lang === "ru" ? "Как это работает" : lang === "en" ? "How it works" : "Qanday işlaydi"}
              </p>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.14] mt-4 pb-1.5">
                {t.howItWorks.title}
              </h2>
              <p className="mt-4 text-[var(--cream)]/50 max-w-sm">{t.howItWorks.subtitle}</p>
            </div>

            <div>
              {steps.map((step, i) => (
                <motion.article
                  key={step.n}
                  className="grid grid-cols-[auto_1fr] gap-6 sm:gap-10 py-10 border-t border-white/10"
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.45 }}
                  transition={{ duration: 0.7, ease, delay: i * 0.04 }}
                >
                  <motion.span
                    className="font-display text-[clamp(3.2rem,8vw,6.5rem)] leading-[1.12] text-[var(--vermilion)]"
                    initial={{ opacity: 0.2 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                  >
                    {step.n}
                  </motion.span>
                  <div className="pt-2">
                    <h3 className="font-display text-2xl sm:text-3xl leading-[1.16] pb-1">{step.title}</h3>
                    <p className="mt-3 text-[var(--cream)]/55 leading-relaxed max-w-lg">{step.desc}</p>
                    <motion.div
                      className="mt-6 h-px bg-[var(--vermilion)] origin-left"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease }}
                    />
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED OFFERS */}
      <section className="bg-[var(--cream)] py-20 sm:py-28">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--vermilion)]">
                {lang === "ru" ? "Каталог" : lang === "en" ? "Catalogue" : "Katalog"}
              </p>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.14] mt-2 pb-1.5">
                {t.stats.offers}
              </h2>
            </div>
            <Link href="/offers" className="font-mono text-[12px] uppercase tracking-[0.14em] hover:text-[var(--vermilion)]">
              {t.hero.browseAll} ↗
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <OfferCardSkeleton key={i} />
              ))}
            </div>
          ) : offers.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Hozirça faol takliflar yöq.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {offers.map((offer, idx) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: (idx % 3) * 0.06, duration: 0.55, ease }}
                >
                  <OfferCard offer={offer} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[var(--cream)] pb-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--hairline)] pt-16">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-stretch">
            <div className="flex flex-col justify-center">
              <h2 className="font-display font-serif text-[clamp(2.4rem,6vw,5rem)] leading-[1.14] max-w-[16ch] pb-1.5">
                {lang === "ru" ? (
                  <>
                    Используйте <span className="font-italic">время</span> вместе
                  </>
                ) : lang === "en" ? (
                  <>
                    Put your <span className="font-italic">time</span> to work
                  </>
                ) : (
                  <>
                    <span className="font-italic">Vaqtingiz</span>ni birga işlating
                  </>
                )}
              </h2>
              <div className="mt-8">
                <MagneticButton>
                  <Link href={user ? "/offers" : "/register"} className="btn-accent inline-flex px-6 py-3.5 text-[13px] uppercase tracking-[0.08em]">
                    {user ? t.hero.browseAll : t.nav.register}
                  </Link>
                </MagneticButton>
              </div>
            </div>

            <aside className="bg-[var(--obsidian)] text-[var(--cream)] border border-[rgba(244,241,234,0.14)] p-7 sm:p-9 flex flex-col justify-between min-h-[240px]">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--vermilion)]">
                {lang === "ru" ? "Стартовый бонус" : lang === "en" ? "Starter bonus" : "Boşlanğiç bonus"}
              </p>
              <div>
                <p className="font-mono text-[clamp(3.4rem,7vw,5.4rem)] leading-none tabular-nums">
                  60
                  <span className="text-[0.28em] ml-2 tracking-[0.16em] text-[var(--vermilion)]">DAQ</span>
                </p>
                <p className="mt-4 text-sm text-[var(--cream)]/55 leading-relaxed">
                  {lang === "ru"
                    ? "Каждый новый участник получает 1.0 кредит времени сразу после регистрации."
                    : lang === "en"
                      ? "Every new member starts with 1.0 time credit — 60 minutes of help."
                      : "Har bir yangi a’zo röyxatdan ötgaç darhol 1.0 vaqt krediti oladi."}
                </p>
              </div>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--cream)]/40">
                1 SOAT = 1 KREDIT
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
