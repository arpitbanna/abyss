"use client";

import { motion } from "framer-motion";
import { SITE_CONFIG } from "@/data/site-config";

export function Statistics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-[680px] mx-auto"
    >
      {/* Crisp drop shadow echoing the retro bevelled frame */}
      <div
        className="absolute inset-0 translate-y-[5px] bg-[#061534]/80 pixel-panel-clip"
        aria-hidden="true"
      />

      {/* Outer cyan-slate border frame */}
      <div className="relative bg-[#3b7ca8]/80 p-[2px] pixel-panel-clip">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-5 gap-x-2 bg-[#0a1f48]/95 px-5 py-5 sm:px-7 sm:py-5 pixel-panel-clip">
          {SITE_CONFIG.stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`flex flex-col items-center justify-center text-center ${
                idx < SITE_CONFIG.stats.length - 1
                  ? "sm:border-r sm:border-[#2a5487]/35"
                  : ""
              }`}
            >
              <span
                className={`font-[family-name:var(--font-pixel)] text-xl sm:text-[22px] md:text-[25px] leading-none tracking-[0.03em] ${
                  stat.accent
                    ? "text-[#b5ec6e] drop-shadow-[0_0_12px_rgba(181,236,110,0.45)]"
                    : "text-[#f5f4e6]"
                }`}
              >
                {stat.value}
              </span>
              <span className="mt-2 font-[family-name:var(--font-mono-retro)] text-[9px] sm:text-[9.5px] uppercase tracking-[0.15em] text-[#9ec4e6]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
