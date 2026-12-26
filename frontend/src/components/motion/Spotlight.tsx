"use client";

import React, { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";

export function Spotlight({
  children,
  className = "",
  color = "rgba(255, 80, 101, 0.18)",
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 120, damping: 24 });
  const y = useSpring(my, { stiffness: 120, damping: 24 });
  const background = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, ${color}, transparent 55%)`;

  const onMove = (e: React.MouseEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    mx.set(e.clientX - box.left);
    my.set(e.clientY - box.top);
  };

  return (
    <div ref={ref} onMouseMove={onMove} className={`relative overflow-hidden ${className}`}>
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 hover:opacity-100"
        style={{ background }}
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
