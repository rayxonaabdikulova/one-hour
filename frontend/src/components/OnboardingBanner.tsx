"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { CheckCircleIcon, CloseIcon, GiftIcon, ShieldIcon } from "./Icons";

const DISMISS_KEY = "bir_soat_onboarding_dismissed";

export function OnboardingBanner() {
  const { user, authLoading } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (authLoading || !user) {
      setVisible(false);
      return;
    }
    const dismissed = localStorage.getItem(`${DISMISS_KEY}_${user.id}`) === "1";
    const incomplete =
      !user.is_email_verified ||
      !user.profile?.bio ||
      (user.skills?.length || 0) === 0;
    setVisible(!dismissed && incomplete);
  }, [user, authLoading]);

  if (!visible || !user) return null;

  const steps = [
    {
      done: !!user.profile?.full_name && !!user.profile?.bio,
      label: "Profilni töldiring",
      href: "/profile",
    },
    {
      done: (user.skills?.length || 0) > 0,
      label: "Könikma qöşing",
      href: "/profile",
    },
    {
      done: user.is_email_verified,
      label: "Emailni tasdiqlang",
      href: "/profile",
    },
    {
      done: false,
      label: "Birinçi taklifingizni joylang",
      href: "/offers/new",
    },
  ];

  const completed = steps.filter((s) => s.done).length;

  const dismiss = () => {
    localStorage.setItem(`${DISMISS_KEY}_${user.id}`, "1");
    setVisible(false);
  };

  return (
    <div className="bg-[var(--obsidian)] text-[var(--cream)] border-b border-white/10 relative overflow-hidden">
      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-5">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-9 h-9 border border-white/15 flex items-center justify-center shrink-0">
              <GiftIcon className="w-4 h-4 text-[var(--vermilion)]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm">
                Xuş kelibsiz, {user.profile?.full_name?.split(" ")[0] || "döstim"}! Hisobingizda{" "}
                <span className="font-mono text-[var(--vermilion)]">{user.balance_minutes} DAQ</span> boşlanğiç kredit bor
              </div>
              <p className="text-xs text-[var(--cream)]/55 mt-0.5">
                Platformadan töliq foydalaniş uçun quyidagi qadamlarni yakunlang ({completed}/{steps.length})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {steps.map((step) => (
              <Link
                key={step.label}
                href={step.href}
                className={`inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 border transition-colors ${
                  step.done
                    ? "border-white/25 text-white"
                    : "border-white/12 hover:border-white/30 text-white"
                }`}
              >
                {step.done ? <CheckCircleIcon className="w-3.5 h-3.5" /> : <ShieldIcon className="w-3.5 h-3.5" />}
                {step.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={dismiss}
              className="p-1.5 hover:bg-white/10 cursor-pointer"
              aria-label="Yopiş"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
