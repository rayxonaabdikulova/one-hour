"use client";

import React from "react";
import { motion } from "framer-motion";

export function MarqueeTicker({
  items,
  className = "",
  speed = 34,
  dark = true,
}: {
  items: string[];
  className?: string;
  speed?: number;
  dark?: boolean;
}) {
  const row = [...items, ...items];

  return (
    <div
      className={`overflow-hidden ${
        dark ? "bg-[var(--obsidian)] text-[var(--cream)]" : "bg-[var(--cream)] text-[var(--obsidian)]"
      } ${className}`}
    >
      <motion.div
        className="flex w-max gap-10 whitespace-nowrap py-3.5"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: speed, ease: "linear", repeat: Infinity }}
      >
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="inline-flex items-center gap-10 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span>{item}</span>
            <span className="text-[var(--vermilion)]">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
