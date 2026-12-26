"use client";

import React from "react";
import { motion } from "framer-motion";

export function Ticker({
  items,
  className = "",
  speed = 28,
}: {
  items: string[];
  className?: string;
  speed?: number;
}) {
  const row = [...items, ...items];

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        className="flex w-max gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: speed, ease: "linear", repeat: Infinity }}
      >
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="inline-flex items-center gap-10">
            <span>{item}</span>
            <span className="text-[var(--signal)]">●</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
