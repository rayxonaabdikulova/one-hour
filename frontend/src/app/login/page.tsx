"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { BrandLogo } from "@/components/Icons";
import { PasswordField } from "@/components/ui";

const DEMO_ACCOUNTS = [
  {
    label: "Madina (Foydalanuvçi)",
    email: "madina@birsoat.uz",
    pass: "Demo1234!",
    desc: "Faol almaşinuvni tasdiqlab köriş uçun",
  },
  {
    label: "Azizbek (Tasdiqlangan yordamçi)",
    email: "aziz@birsoat.uz",
    pass: "Demo1234!",
    desc: "Kelgan yordam sörovini qabul qiliş uçun",
  },
  {
    label: "Rayxona (Administrator)",
    email: "admin@birsoat.uz",
    pass: "Admin1234!",
    desc: "Admin va moderatsiya panelini köriş uçun",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, t, showToast } = useApp();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(identifier, password);
      showToast("Tizimga muvaffaqiyatli kirdingiz!");
      router.push("/offers");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Kirişda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (email: string, pass: string) => {
    setError("");
    setSubmitting(true);
    try {
      const u = await login(email, pass);
      showToast(`Xuş kelibsiz, ${u.profile?.full_name || u.email}!`);
      router.push(u.role === "admin" ? "/admin-panel" : "/exchanges");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Kirişda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-12 sm:py-16 animate-fade-up">
      <div className="grid lg:grid-cols-2 border border-[var(--hairline)] bg-[var(--surface-tint)]">
        <div className="hidden lg:flex flex-col justify-between bg-[var(--obsidian)] text-[var(--cream)] p-10 min-h-[640px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--vermilion)]">
            {t.tashkentPilot}
          </p>
          <div>
            <p className="font-display text-5xl leading-[1.14] pb-1.5">
              <span className="font-italic">Vaqt</span> bilan yordam ber.
            </p>
            <p className="mt-4 text-sm text-[var(--cream)]/55 max-w-sm">{t.slogan}</p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--cream)]/35">
            60 DAQ = 1 KREDIT
          </p>
        </div>

        <div className="p-7 sm:p-10 space-y-6 bg-[var(--cream)]">
          <div className="flex items-center gap-3">
            <BrandLogo className="w-10 h-10" />
            <div>
              <h1 className="font-display text-4xl leading-[1.14] pb-1">{t.nav.login}</h1>
              <p className="text-sm text-[var(--muted)]">{t.slogan}</p>
            </div>
          </div>

          {error && (
            <div className="border border-rose-300 text-rose-800 text-sm px-4 py-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-identifier" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                Email yoki telefon raqami
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="aziz@birsoat.uz yoki +998901112233"
                className="field"
              />
            </div>

            <PasswordField
              id="login-password"
              label="Parol"
              value={password}
              onChange={setPassword}
              required
              placeholder="••••••••"
              hint={
                <Link href="/forgot-password" className="text-xs text-[var(--vermilion)]">
                  Parolni unutdingizmi?
                </Link>
              }
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-accent disabled:opacity-60 text-sm py-3 cursor-pointer"
            >
              {submitting ? t.common.loading : t.nav.login}
            </button>
          </form>

          <div className="pt-5 border-t border-[var(--hairline)] space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              Demo hisoblar
            </p>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={submitting}
                onClick={() => quickLogin(acc.email, acc.pass)}
                className="w-full text-left p-3 border border-[var(--hairline)] hover:border-[var(--obsidian)] transition-colors cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm">{acc.label}</span>
                  <span className="font-mono text-[11px] text-[var(--vermilion)] truncate">{acc.email}</span>
                </div>
                <div className="text-[11px] text-[var(--muted)] mt-0.5">{acc.desc}</div>
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-[var(--muted)]">
            Hisobingiz yöqmi?{" "}
            <Link href="/register" className="text-[var(--obsidian)] underline underline-offset-2">
              {t.nav.register}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
