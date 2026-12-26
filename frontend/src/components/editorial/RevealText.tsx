"use client";

import React from "react";
import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

const wordClipClass = "inline-block overflow-hidden align-bottom mr-[0.28em] pb-[0.18em]";

export function RevealText({
  text,
  className = "",
  delay = 0,
  italicWords = [],
  as: Tag = "h1",
}: {
  text: string;
  className?: string;
  delay?: number;
  italicWords?: string[];
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const words = text.split(" ");
  const italicSet = new Set(italicWords.map((w) => w.toLowerCase()));

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => {
        const clean = word.replace(/[.,!?—]/g, "").toLowerCase();
        const italic = italicSet.has(clean);
        return (
          <span key={`${word}-${i}`} className={wordClipClass} aria-hidden="true">
            <motion.span
              className={`inline-block ${italic ? "font-italic" : ""}`}
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ delay: delay + i * 0.055, duration: 0.78, ease }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

export function RevealOnView({
  text,
  className = "",
  delay = 0,
  italicWords = [],
  as: Tag = "h2",
}: {
  text: string;
  className?: string;
  delay?: number;
  italicWords?: string[];
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const words = text.split(" ");
  const italicSet = new Set(italicWords.map((w) => w.toLowerCase()));
  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => {
        const clean = word.replace(/[.,!?—]/g, "").toLowerCase();
        const italic = italicSet.has(clean);
        return (
          <span key={`${word}-${i}`} className={wordClipClass} aria-hidden="true">
            <motion.span
              className={`inline-block ${italic ? "font-italic" : ""}`}
              initial={{ y: "110%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: 0.2, margin: "0px 0px -8% 0px" }}
              transition={{ delay: delay + i * 0.04, duration: 0.7, ease }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
