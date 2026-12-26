"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { apiFetch } from "@/lib/api";
import { LocationItem } from "@/lib/types";
import { BrandLogo, GiftIcon } from "@/components/Icons";
import { PasswordField, StepProgress } from "@/components/ui";
import { displayUz } from "@/lib/uzbek";

export default function RegisterPage() {
  const router = useRouter();
  const { register, lang, t, user, authLoading, showToast } = useApp();
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+998");
  const [locationId, setLocationId] = useState<string>("");
  const [password, setPassword] = useState("");
  const [isAdult, setIsAdult] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<LocationItem[]>("/profiles/locations/")
      .then((data) => {
        setLocations(data);
        if (data.length > 0) setLocationId(String(data[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/profile");
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isAdult) {
      setError("Mustaqil foydalanuvçi 18 yoşdan katta bölişi kerak.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        location_id: locationId ? Number(locationId) : null,
        preferred_language: lang,
        is_adult_confirmed: isAdult,
      });
      showToast(
        "Röyxatdan ötdingiz! Hisobingizga +60 daqiqa (1.0 kredit) qöşildi.",
      );
      router.push("/profile");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Röyxatdan ötişda xatolik",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const passwordStrength =
    password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)
      ? "Kuçli"
      : password.length >= 8
        ? "Örtaça"
        : password.length > 0
          ? "Zaif"
          : "";

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-12 sm:py-16 animate-fade-up">
      <div className="grid lg:grid-cols-2 border border-[var(--hairline)]">
        <div className="hidden lg:flex flex-col justify-between bg-[var(--obsidian)] text-[var(--cream)] p-10 min-h-[720px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--vermilion)]">
            {t.tashkentPilot}
          </p>
          <div>
            <p className="font-display text-5xl leading-[1.14] pb-1.5">
              <span className="font-italic">Vaqt</span> kreditini boşlang.
            </p>
            <p className="mt-4 text-sm text-[var(--cream)]/55 max-w-sm">
              Röyxatdan öting va darhol{" "}
              <span className="font-mono text-[var(--vermilion)]">+60 DAQ</span>{" "}
              boşlanğiç kredit oling.
            </p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--cream)]/35">
            60 DAQ = 1 KREDIT
          </p>
        </div>

        <div className="p-7 sm:p-10 space-y-6 bg-[var(--cream)]">
          <div className="flex items-center gap-3">
            <BrandLogo className="w-10 h-10" />
            <div>
              <h1 className="font-display text-4xl leading-[1.14] pb-1">{t.nav.register}</h1>
              <p className="text-xs text-[var(--muted)] mt-2">
                Röyxatdan ötgan har bir kişi oddiy foydalanuvçi böladi.
              </p>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vermilion)] border border-[var(--hairline)] px-2.5 py-1 mt-2">
                <GiftIcon className="w-3.5 h-3.5 text-[var(--vermilion)]" />
                <span>Bonus: +60 DAQ</span>
              </div>
            </div>
          </div>

          <StepProgress
            current={0}
            steps={[
              "Hisob oçiş",
              "Profil töldiriş",
              "Könikma qöşiş",
              "Taklif joylaş",
            ]}
          />

          {error && (
            <div className="border border-rose-300 text-rose-800 text-sm px-4 py-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                Ism va familiya *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Dilşod Karimov"
                className="field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                  Email manzil *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.uz"
                  className="field"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                  Telefon raqami *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998901234567"
                  className="field"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                Toşkent tumani / hudud
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="field bg-transparent"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {displayUz(loc.label, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <PasswordField
                id="register-password"
                label="Parol (kamida 8 ta belgi) *"
                value={password}
                onChange={setPassword}
                required
                minLength={8}
                placeholder="Kamida 8 ta belgi"
              />
              {passwordStrength && (
                <p
                  className={`text-[11px] font-semibold ${
                    passwordStrength === "Kuçli"
                      ? "text-[var(--obsidian)]"
                      : passwordStrength === "Örtaça"
                        ? "text-[var(--vermilion)]"
                        : "text-rose-600"
                  }`}
                >
                  Parol kuçi: {passwordStrength}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[var(--muted)] bg-[var(--surface-tint)] p-3 border border-[var(--hairline)] cursor-pointer">
              <input
                type="checkbox"
                checked={isAdult}
                onChange={(e) => setIsAdult(e.target.checked)}
                className="mt-0.5 accent-[var(--vermilion)] w-4 h-4"
              />
              <span>
                Men 18 yoşdan katta ekanligimni va BIR SOAT platformasida vaqt
                kreditlari pulga almaştirilmasligi qoidalarini tasdiqlayman.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-accent disabled:opacity-60 text-sm py-3 cursor-pointer"
            >
              {submitting ? t.common.loading : t.nav.register}
            </button>
          </form>

          <p className="text-center text-xs text-[var(--muted)]">
            Allaqaçon hisobingiz bormi?{" "}
            <Link
              href="/login"
              className="text-[var(--obsidian)] underline underline-offset-2"
            >
              {t.nav.login}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
