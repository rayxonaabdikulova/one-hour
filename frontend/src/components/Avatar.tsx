"use client";

import React from "react";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "w-7 h-7 text-xs",
  md: "w-9 h-9 text-xs",
  lg: "w-12 h-12 text-base",
  xl: "w-20 h-20 text-2xl",
};

export function Avatar({ src, name, size = "md", className = "" }: AvatarProps) {
  const initials = (name || "U")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name || "User"}
        className={`${SIZE_CLASSES[size]} object-cover border border-[var(--hairline)] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} bg-[var(--obsidian)] text-[var(--cream)] font-mono flex items-center justify-center shrink-0 ${className}`}
    >
      {initials}
    </div>
  );
}
