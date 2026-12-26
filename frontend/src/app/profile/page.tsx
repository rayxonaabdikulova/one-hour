"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";
import { apiFetch, apiUpload } from "@/lib/api";
import { LocationItem, OfferItem, SkillItem } from "@/lib/types";
import { formatMinutesToCredits, getSkillName } from "@/locales/translations";
import { displayUz } from "@/lib/uzbek";
import { OfferCard } from "@/components/OfferCard";
import { Avatar } from "@/components/Avatar";
import {
  ClockIcon,
  ShieldIcon,
  StarIcon,
  VerifiedIcon,
} from "@/components/Icons";

export default function ProfilePage() {
  const { lang, t, user, authLoading, showToast, refreshUser } = useApp();
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [allSkills, setAllSkills] = useState<SkillItem[]>([]);
  const [myOffers, setMyOffers] = useState<OfferItem[]>([]);

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [locationId, setLocationId] = useState("");
  const [preferredLang, setPreferredLang] = useState("uz");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [newSkill, setNewSkill] = useState("");
  const [newProf, setNewProf] = useState("intermediate");

  // Email verification state
  const [verifyCodeSent, setVerifyCodeSent] = useState(false);
  const [verifyDevCode, setVerifyDevCode] = useState<string | null>(null);
  const [verifyInput, setVerifyInput] = useState("");
  const [verifying, setVerifying] = useState(false);

  // Change password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  const loadExtras = useCallback(async () => {
    const [locs, skills, offers] = await Promise.all([
      apiFetch<LocationItem[]>("/profiles/locations/").catch(() => []),
      apiFetch<SkillItem[]>("/skills/list/").catch(() => []),
      apiFetch<OfferItem[]>("/offers/?mine=1").catch(() => []),
    ]);
    setLocations(locs);
    setAllSkills(skills);
    setMyOffers(offers);
  }, []);

  useEffect(() => {
    if (user) {
      loadExtras();
      setFullName(user.profile?.full_name || "");
      setBio(user.profile?.bio || "");
      setLocationId(
        user.profile?.location ? String(user.profile.location) : "",
      );
      setPreferredLang(user.profile?.preferred_language || "uz");
    }
  }, [user, loadExtras]);

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl leading-[1.14] pb-1 text-[var(--obsidian)]">
          Profilni köriş uçun kiring
        </h1>
        <Link
          href="/login"
          className="inline-block bg-[var(--vermilion)] text-white font-bold text-sm px-6 py-3 "
        >
          {t.nav.login}
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-[var(--muted)]">
        {t.common.loading}
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/profiles/me/", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName.trim(),
          bio: bio.trim(),
          location: locationId ? Number(locationId) : null,
          preferred_language: preferredLang,
        }),
      });
      await refreshUser();
      showToast("Profil ma'lumotlari saqlandi.");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      await apiUpload("/profiles/me/avatar/", formData);
      await refreshUser();
      showToast("Profil rasmi muvaffaqiyatli yangilandi!");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Rasm yuklaşda xatolik",
        "error",
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRequestEmailVerify = async () => {
    setVerifying(true);
    try {
      const res = await apiFetch<{ detail: string; dev_code?: string }>(
        "/auth/verify-email/request/",
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      setVerifyCodeSent(true);
      setVerifyDevCode(res.dev_code || null);
      showToast(res.detail, "info");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    } finally {
      setVerifying(false);
    }
  };

  const handleConfirmEmailVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      await apiFetch("/auth/verify-email/confirm/", {
        method: "POST",
        body: JSON.stringify({ code: verifyInput.trim() }),
      });
      await refreshUser();
      setVerifyCodeSent(false);
      setVerifyInput("");
      showToast("Emailingiz muvaffaqiyatli tasdiqlandi!");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Kod notöğri", "error");
    } finally {
      setVerifying(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPass(true);
    try {
      const res = await apiFetch<{ detail: string }>("/auth/change-password/", {
        method: "POST",
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      setOldPassword("");
      setNewPassword("");
      showToast(res.detail);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Parolni almaştirişda xatolik",
        "error",
      );
    } finally {
      setChangingPass(false);
    }
  };

  const addSkill = async () => {
    if (!newSkill) return;
    try {
      await apiFetch("/skills/my/", {
        method: "POST",
        body: JSON.stringify({ skill: Number(newSkill), proficiency: newProf }),
      });
      setNewSkill("");
      await refreshUser();
      showToast("Könikma qöşildi.");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  const removeSkill = async (id: number) => {
    try {
      await apiFetch(`/skills/my/${id}/`, { method: "DELETE" });
      await refreshUser();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Xatolik", "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Email verification banner */}
      {!user.is_email_verified && (
        <div className="bg-[var(--surface-tint)] border border-[var(--hairline)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-medium text-[var(--obsidian)] flex items-center gap-2">
              <ShieldIcon className="w-4 h-4 text-[var(--vermilion)]" />
              <span>Email manzilingiz hali tasdiqlanmagan</span>
            </div>
            <p className="text-xs text-[var(--obsidian)]">
              Hisobingiz xavfsizligi va hamjamiyat işonçi uçun{" "}
              <strong>{user.email}</strong> manzilini tasdiqlang.
            </p>
            {verifyDevCode && (
              <p className="text-xs font-mono text-[var(--obsidian)] bg-[var(--surface-tint)] inline-block px-2.5 py-1 mt-1">
                Dev kod: <strong>{verifyDevCode}</strong>
              </p>
            )}
          </div>

          {!verifyCodeSent ? (
            <button
              type="button"
              onClick={handleRequestEmailVerify}
              disabled={verifying}
              className="px-4 py-2.5 bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              {verifying ? "Yuborilmoqda..." : "Tasdiqlaş kodini yuboriş"}
            </button>
          ) : (
            <form
              onSubmit={handleConfirmEmailVerify}
              className="flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                required
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="6 xonali kod"
                className="w-32 border border-[var(--hairline-strong)] bg-[var(--cream)] px-3 py-2 text-xs font-mono"
              />
              <button
                type="submit"
                disabled={verifying}
                className="px-4 py-2 bg-[var(--vermilion)] text-white text-xs font-bold cursor-pointer"
              >
                Tasdiqlaş
              </button>
            </form>
          )}
        </div>
      )}

      {/* Header card with Avatar upload */}
      <div className="bg-[var(--obsidian)] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="flex flex-col items-center gap-2 shrink-0">
          <Avatar
            src={user.profile?.avatar}
            name={user.profile?.full_name || user.email}
            size="xl"
            className="ring-4 ring-white/20"
          />
          <label className="text-[11px] font-bold bg-[var(--cream)]/15 hover:bg-[var(--cream)]/25 border border-white/20 px-3 py-1 cursor-pointer transition-colors">
            {uploadingAvatar ? "Yuklanmoqda..." : "Rasm yuklaş"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-3xl sm:text-4xl leading-[1.18] pb-1.5 truncate">
              {user.profile?.full_name || user.email}
            </h1>
            {user.profile?.is_verified && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-[var(--vermilion)]/20 text-[var(--cream)] px-2.5 py-1">
                <VerifiedIcon className="w-3.5 h-3.5" /> {t.common.verified}
              </span>
            )}
            {user.is_email_verified && (
              <span className="text-xs font-bold bg-[var(--vermilion)]/20 text-[var(--cream)] px-2.5 py-1">
                Email ✓
              </span>
            )}
            <span className="text-xs font-bold bg-[var(--cream)]/15 px-2.5 py-1 ">
              {t.roles[user.role]}
            </span>
          </div>
          <p className="text-sm text-[var(--cream)]/80">
            {user.email} • {user.phone}
          </p>
          <div className="flex items-center gap-4 flex-wrap text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold text-[var(--vermilion)]">
              <ClockIcon className="w-4 h-4" />
              {formatMinutesToCredits(user.balance_minutes)} {t.common.credits}{" "}
              ({user.balance_minutes} {t.common.minutes})
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <StarIcon className="w-4 h-4 text-[var(--vermilion)]" />
              {user.rating_avg ? user.rating_avg.toFixed(1) : "Yangi"} (
              {user.reviews_count})
            </span>
            <span className="font-semibold text-[var(--cream)]/80">
              {user.completed_exchanges_count} ta almaşinuv
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Edit profile */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[var(--cream)] border border-[var(--hairline)] p-6 sm:p-7 space-y-4 "
        >
          <h2 className="text-lg font-medium text-[var(--obsidian)]">
            Profil ma’lumotlari
          </h2>

          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Ism va familiya
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[var(--vermilion)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
              Qisqaça ma’lumot (bio)
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Özingiz va qanday yordam bera olişingiz haqida yozing..."
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[var(--vermilion)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Hudud
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value="">Tanlanmagan</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {displayUz(loc.label, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--obsidian)] mb-1.5">
                Interfeys tili
              </label>
              <select
                value={preferredLang}
                onChange={(e) => setPreferredLang(e.target.value)}
                className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value="uz">Özbekça</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] text-white font-bold text-sm px-6 py-2.5 cursor-pointer disabled:opacity-60"
            >
              {saving ? t.common.loading : t.common.save}
            </button>
          </div>
        </form>

        {/* Right column: Skills + Change Password */}
        <div className="lg:col-span-5 space-y-6">
          {/* Skills */}
          <div className="bg-[var(--cream)] border border-[var(--hairline)] p-6 sm:p-7 space-y-4 ">
            <h2 className="text-lg font-medium text-[var(--obsidian)]">
              Mening könikmalarim
            </h2>

            <div className="flex flex-wrap gap-2">
              {user.skills.length === 0 && (
                <p className="text-sm text-[var(--muted)]">
                  Hali könikmalar qöşilmagan.
                </p>
              )}
              {user.skills.map((us) => (
                <span
                  key={us.id}
                  className="inline-flex items-center gap-2 bg-[var(--surface-tint)] border border-[var(--hairline)] text-[var(--obsidian)] text-xs font-semibold px-3 py-1.5 "
                >
                  {getSkillName(us.skill_detail, lang)}
                  <span className="text-[10px] text-[var(--vermilion)]/80">
                    • {t.proficiency[us.proficiency]}
                  </span>
                  <button
                    onClick={() => removeSkill(us.id)}
                    className="text-[var(--vermilion)] hover:text-rose-600 cursor-pointer font-bold"
                    aria-label="remove"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--hairline)] space-y-2.5">
              <select
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="w-full border border-[var(--hairline-strong)] px-3 py-2.5 text-sm bg-[var(--cream)]"
              >
                <option value="">Könikma tanlang...</option>
                {allSkills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {getSkillName(s, lang)}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <select
                  value={newProf}
                  onChange={(e) => setNewProf(e.target.value)}
                  className="flex-1 border border-[var(--hairline-strong)] px-3 py-2.5 text-sm bg-[var(--cream)]"
                >
                  <option value="beginner">{t.proficiency.beginner}</option>
                  <option value="intermediate">
                    {t.proficiency.intermediate}
                  </option>
                  <option value="expert">{t.proficiency.expert}</option>
                </select>
                <button
                  type="button"
                  onClick={addSkill}
                  className="bg-[var(--vermilion)] hover:bg-[var(--vermilion-deep)] text-white text-sm font-bold px-4 cursor-pointer"
                >
                  Qöşiş
                </button>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="bg-[var(--cream)] border border-[var(--hairline)] p-6 sm:p-7 space-y-3.5 "
          >
            <h2 className="text-lg font-medium text-[var(--obsidian)]">
              Parolni almaştiriş
            </h2>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Joriy parol"
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Yangi parol (kamida 8 ta belgi)"
              className="w-full border border-[var(--hairline-strong)] px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={changingPass}
              className="w-full bg-[var(--obsidian)] hover:bg-[#2a2926] text-white text-xs font-bold py-2.5 cursor-pointer disabled:opacity-60"
            >
              {changingPass ? "Saqlanmoqda..." : "Parolni yangilaş"}
            </button>
          </form>
        </div>
      </div>

      {/* My offers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium text-[var(--obsidian)]">
            Mening takliflarim ({myOffers.length})
          </h2>
          <Link
            href="/offers/new"
            className="text-sm font-bold text-[var(--vermilion)] hover:underline"
          >
            + {t.nav.createOffer}
          </Link>
        </div>
        {myOffers.length === 0 ? (
          <div className="bg-[var(--cream)] border border-[var(--hairline)] p-8 text-center text-sm text-[var(--muted)]">
            Siz hali yordam taklifi joylamagansiz.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myOffers.map((o) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
