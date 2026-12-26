"use client";

import React from "react";
import Link from "next/link";
import { MagneticButton } from "@/components/motion/MagneticButton";

type Variant = "accent" | "ink" | "ghost" | "line";

const styles: Record<Variant, string> = {
  accent: "bg-[var(--vermilion)] text-white hover:bg-[var(--vermilion-deep)]",
  ink: "bg-[var(--obsidian)] text-[var(--cream)] hover:bg-[#2a2926]",
  ghost: "border border-[rgba(244,241,234,0.35)] text-[var(--cream)] hover:bg-white/10",
  line: "border border-[var(--hairline-strong)] text-[var(--obsidian)] hover:border-[var(--obsidian)]",
};

export function EditorialButton({
  children,
  href,
  onClick,
  type = "button",
  variant = "accent",
  className = "",
  disabled,
  magnetic = false,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: Variant;
  className?: string;
  disabled?: boolean;
  magnetic?: boolean;
}) {
  const cls = `inline-flex items-center justify-center gap-2 px-5 py-3 text-[13px] font-semibold tracking-[0.04em] uppercase rounded-[6px] transition-colors ${styles[variant]} ${className} ${
    disabled ? "opacity-50 pointer-events-none" : ""
  }`;

  const node = href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={`${cls} cursor-pointer`}>
      {children}
    </button>
  );

  if (!magnetic) return node;
  return <MagneticButton>{node}</MagneticButton>;
}
