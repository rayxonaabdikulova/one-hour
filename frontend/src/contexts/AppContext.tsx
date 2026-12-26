"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ApiError, apiFetch, clearTokens, getAccessToken, setTokens } from "@/lib/api";
import { Lang, NotificationItem, UserDetail } from "@/lib/types";
import { mapUzTree, toUpdatedUzbek } from "@/lib/uzbek";
import { translations } from "@/locales/translations";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof translations)[Lang];
  user: UserDetail | null;
  authLoading: boolean;
  unreadNotifications: number;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<UserDetail>;
  register: (payload: {
    email: string;
    phone: string;
    password: string;
    full_name: string;
    location_id?: number | null;
    preferred_language: Lang;
    is_adult_confirmed: boolean;
  }) => Promise<UserDetail>;
  logout: () => void;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");
  const [user, setUser] = useState<UserDetail | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const langRef = useRef(lang);
  langRef.current = lang;

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now() + Math.random();
    const text = langRef.current === "uz" ? toUpdatedUzbek(message) : message;
    setToasts((prev) => [...prev.slice(-3), { id, message: text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, type === "error" ? 6500 : 4200);
  }, []);

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    if (typeof window !== "undefined") {
      localStorage.setItem("bir_soat_lang", nextLang);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!getAccessToken()) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const data = await apiFetch<{ unread_count: number; items: NotificationItem[] }>("/notifications/");
      setUnreadNotifications(data.unread_count || 0);
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getAccessToken()) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const me = await apiFetch<UserDetail>("/auth/me/");
      setUser(me);
      await refreshNotifications();
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearTokens();
        setUser(null);
      }
    } finally {
      setAuthLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bir_soat_lang") as Lang | null;
      if (saved === "uz" || saved === "ru" || saved === "en") {
        setLangState(saved);
      }
    }
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await apiFetch<{ access: string; refresh: string; user: UserDetail }>("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });
      setTokens(res.access, res.refresh);
      setUser(res.user);
      await refreshNotifications();
      return res.user;
    },
    [refreshNotifications]
  );

  const register = useCallback(
    async (payload: {
      email: string;
      phone: string;
      password: string;
      full_name: string;
      location_id?: number | null;
      preferred_language: Lang;
      is_adult_confirmed: boolean;
    }) => {
      const res = await apiFetch<{ access: string; refresh: string; user: UserDetail }>("/auth/register/", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setTokens(res.access, res.refresh);
      setUser(res.user);
      await refreshNotifications();
      return res.user;
    },
    [refreshNotifications]
  );

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    setUnreadNotifications(0);
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: lang === "uz" ? (mapUzTree(translations.uz) as (typeof translations)["uz"]) : translations[lang],
        user,
        authLoading,
        unreadNotifications,
        refreshUser,
        refreshNotifications,
        login,
        register,
        logout,
        showToast,
      }}
    >
      {children}
      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex w-max max-w-[calc(100vw-3rem)] flex-col gap-2.5 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto animate-toast-in px-4 py-3.5 border text-sm flex items-start gap-3 break-words ${
              toast.type === "error"
                ? "bg-[var(--cream)] border-rose-300 text-rose-900"
                : toast.type === "info"
                ? "bg-[var(--cream)] border-[var(--hairline-strong)] text-[var(--obsidian)]"
                : "bg-[var(--obsidian)] border-[var(--obsidian)] text-[var(--cream)]"
            }`}
          >
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 ${
                toast.type === "error"
                  ? "bg-rose-500"
                  : toast.type === "info"
                  ? "bg-[var(--obsidian)]"
                  : "bg-[var(--vermilion)]"
              }`}
            />
            <span className="min-w-0 flex-1 leading-relaxed break-words">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className={`shrink-0 text-xs px-2 py-1 cursor-pointer ${
                toast.type === "success" ? "text-[var(--cream)]/70" : "text-[var(--muted)]"
              }`}
              aria-label="Yopiş"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
