"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function OfferCardSkeleton() {
  return (
    <div className="bg-[var(--surface-tint)] border border-[var(--hairline)] p-5 space-y-4">
      <div className="flex justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-7 w-[80%]" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-[60%]" />
      <div className="pt-3 border-t border-[var(--hairline)]">
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  icon,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-[var(--hairline-strong)] p-10 sm:p-12 text-center space-y-4 animate-fade-up">
      {icon && (
        <div className="mx-auto w-12 h-12 border border-[var(--hairline)] text-[var(--obsidian)] flex items-center justify-center">
          {icon}
        </div>
      )}
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="font-display text-2xl leading-[1.16] pb-1 text-[var(--obsidian)]">{title}</h3>
        {description && <p className="text-sm text-[var(--muted)] leading-relaxed">{description}</p>}
      </div>
      {actionLabel && actionHref && (
        <Link href={actionHref} className="inline-flex items-center justify-center btn-accent text-sm px-5 py-2.5">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button type="button" onClick={onAction} className="inline-flex items-center justify-center btn-accent text-sm px-5 py-2.5 cursor-pointer">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fade-up">
      <div className="min-w-0">
        {eyebrow && (
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--vermilion)]">{eyebrow}</span>
        )}
        <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.14] text-[var(--obsidian)] mt-2 pb-1.5">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--muted)] mt-3 max-w-2xl leading-relaxed">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const tones = {
    neutral: "border-[var(--hairline)] text-[var(--muted)]",
    success: "border-[var(--obsidian)] text-[var(--obsidian)]",
    warning: "border-[var(--vermilion)] text-[var(--vermilion)]",
    danger: "border-rose-700 text-rose-800",
    info: "border-[var(--hairline-strong)] text-[var(--obsidian)]",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 border font-mono text-[10px] uppercase tracking-[0.12em] ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Tasdiqlaş",
  cancelLabel = "Bekor qiliş",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[rgba(17,17,16,0.55)] flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div className="bg-[var(--cream)] border border-[var(--hairline)] max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div>
          <h3 id="confirm-dialog-title" className="font-display text-2xl leading-[1.16] pb-1">
            {title}
          </h3>
          {description && <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">{description}</p>}
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2.5 border border-[var(--hairline-strong)] text-sm cursor-pointer disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2.5 text-sm text-white cursor-pointer disabled:opacity-60 ${
              danger ? "bg-rose-700" : "bg-[var(--vermilion)]"
            }`}
          >
            {loading ? "Kuting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  minLength,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  hint?: React.ReactNode;
}) {
  const [visible, setVisible] = React.useState(false);
  const { lang } = useApp();
  const showLabel = lang === "ru" ? "Показать" : lang === "en" ? "Show" : "Körsat";
  const hideLabel = lang === "ru" ? "Скрыть" : lang === "en" ? "Hide" : "Yaşir";
  const showAria = lang === "ru" ? "Показать пароль" : lang === "en" ? "Show password" : "Parolni körsatiş";
  const hideAria = lang === "ru" ? "Скрыть пароль" : lang === "en" ? "Hide password" : "Parolni yaşiriş";

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5 gap-2">
        <label htmlFor={id} className="block text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
          {label}
        </label>
        {hint}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="field pr-16"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-0 top-1/2 -translate-y-1/2 text-xs text-[var(--vermilion)] cursor-pointer"
          aria-label={visible ? hideAria : showAria}
        >
          {visible ? hideLabel : showLabel}
        </button>
      </div>
    </div>
  );
}

export function StepProgress({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="grid grid-cols-1 sm:grid-cols-4 gap-2">
      {steps.map((step, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <li
            key={step}
            className={`px-3 py-2.5 border text-xs leading-snug break-words ${
              done
                ? "border-[var(--obsidian)] text-[var(--obsidian)]"
                : active
                ? "border-[var(--vermilion)] text-[var(--vermilion)]"
                : "border-[var(--hairline)] text-[var(--muted)]"
            }`}
          >
            <span className="block font-mono text-[10px] uppercase tracking-wide opacity-70 mb-0.5">
              0{idx + 1}
            </span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
