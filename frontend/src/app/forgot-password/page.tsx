"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";
import { BrandLogo } from "@/components/Icons";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { showToast } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ detail: string; dev_code?: string; email_configured?: boolean }>(
        "/auth/password-reset/request/",
        {
          method: "POST",
          body: JSON.stringify({ identifier: identifier.trim() }),
        },
      );
      setDevCode(res.dev_code || null);
      setStep(2);
      showToast(res.detail, "info");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ detail: string }>(
        "/auth/password-reset/confirm/",
        {
          method: "POST",
          body: JSON.stringify({
            identifier: identifier.trim(),
            code: code.trim(),
            new_password: newPassword,
          }),
        },
      );
      showToast(res.detail);
      router.push("/login");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Parolni tiklaşda xatolik",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-[var(--cream)] border border-[var(--hairline)] p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BrandLogo className="w-12 h-12" />
          </div>
          <h1 className="font-display text-4xl leading-[1.14] pb-1 text-[var(--obsidian)]">
            Parolni tiklaş
          </h1>
          <p className="text-sm text-[var(--muted)]">
            {step === 1
              ? "Hisobingizga boğlangan email yoki telefon raqamini kiriting."
              : "Yuborilgan 6 xonali kod va yangi parolni kiriting."}
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm px-4 py-3">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Email yoki telefon raqami
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="aziz@birsoat.uz yoki +998901112233"
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[var(--vermilion)]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] disabled:opacity-60 text-white font-bold text-sm py-3 cursor-pointer"
            >
              {submitting ? "Yuborilmoqda..." : "Tasdiqlaş kodini yuboriş"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            {devCode && (
              <div className="bg-[var(--surface-tint)] border border-[var(--hairline)] p-3 text-xs text-[var(--obsidian)]">
                Lokal sinov rejimi: sizning tasdiqlaş kodingiz —{" "}
                <strong className="font-mono text-sm">{devCode}</strong>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                6 xonali kod *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:border-[var(--vermilion)]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Yangi parol (kamida 8 ta belgi) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[var(--vermilion)]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] disabled:opacity-60 text-white font-bold text-sm py-3 cursor-pointer"
            >
              {submitting ? "Saqlanmoqda..." : "Parolni yangilaş"}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[var(--muted)]">
          <Link
            href="/login"
            className="font-bold text-[var(--vermilion)] hover:underline"
          >
            ← Kiriş sahifasiga qaytiş
          </Link>
        </p>
      </div>
    </div>
  );
}
