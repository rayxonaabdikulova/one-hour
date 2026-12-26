"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";

export function CountUp({
  value,
  suffix = "",
  className = "",
  duration = 1.4,
}: {
  value: number | string | undefined | null;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const numeric = typeof value === "number" ? value : Number(String(value ?? "").replace(/[^\d.]/g, ""));
  const isNumeric = Number.isFinite(numeric) && String(value ?? "").match(/^\d/) !== null;
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 20, mass: 0.8 });
  const [display, setDisplay] = useState("—");

  useEffect(() => {
    if (!inView) return;
    if (!isNumeric) {
      setDisplay(value == null ? "—" : String(value));
      return;
    }
    motionVal.set(0);
    const t = setTimeout(() => motionVal.set(numeric), 80);
    return () => clearTimeout(t);
  }, [inView, isNumeric, numeric, value, motionVal]);

  useEffect(() => {
    if (!isNumeric) return;
    const unsub = spring.on("change", (v) => {
      setDisplay(Math.round(v).toLocaleString("uz-UZ"));
    });
    return unsub;
  }, [spring, isNumeric]);

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
    >
      {display}
      {suffix}
    </motion.span>
  );
}
