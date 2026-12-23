"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-config";
import { PixelBackground } from "./PixelBackground";
import { Statistics } from "./Statistics";

interface HeroProps {
  onComingSoon: () => void;
}

export function Hero({ onComingSoon }: HeroProps) {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-center sky-gradient overflow-hidden px-4 sm:px-6 pt-24 pb-36 sm:pb-44 md:pb-48">
      {/* Pixel-art sky, moon, clouds, stars & campus skyline */}
      <PixelBackground />

      {/* Main Centered Content */}
      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center text-center">
        {/* Top institutional label */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 sm:mb-7 inline-flex items-center gap-2.5 border border-[#5ba8d6]/55 bg-[#081d46]/72 px-4 py-1.5 backdrop-blur-xs"
        >
          <span
            className="h-2 w-2 bg-[#b5ec6e] shadow-[0_0_8px_rgba(181,236,110,0.85)]"
            aria-hidden="true"
          />
          <span className="font-[family-name:var(--font-mono-retro)] text-[9.5px] sm:text-[11px] font-bold tracking-[0.2em] text-[#e6f3fc]">
            {SITE_CONFIG.brand.institution}
          </span>
        </motion.div>

        {/* Main Pixel Display Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-[family-name:var(--font-pixel)] text-[clamp(2.45rem,8.4vw,6.25rem)] font-bold leading-[0.94] tracking-[0.04em] text-[#f5f4e6] pixel-heading-shadow select-none"
        >
          {SITE_CONFIG.hero.heading}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 sm:mt-7 max-w-[660px] text-[15px] sm:text-[17px] md:text-[18.5px] font-medium leading-[1.6] text-[#e9f4fc]/95 drop-shadow-[0_1px_6px_rgba(6,20,54,0.3)]"
        >
          {SITE_CONFIG.hero.subtitle}
        </motion.p>

        {/* Primary Focal Point: EXPLORE CLUBS CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 sm:mt-10 flex flex-col items-center gap-4"
        >
          <motion.div
            whileHover={{ y: -3, scale: 1.025 }}
            whileTap={{ y: 2, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
          >
            <Link
              href={SITE_CONFIG.hero.primaryHref}
              className="group relative inline-flex items-center justify-center gap-3.5 border-2 border-[#07193a] bg-[#b5ec6e] px-9 py-4 sm:px-14 sm:py-5 font-[family-name:var(--font-mono-retro)] text-sm sm:text-base md:text-[18px] font-bold tracking-[0.14em] text-[#071a3e] pixel-shadow-lime transition-all hover:bg-[#c5f584] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5f4e6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b2154]"
            >
              <span>{SITE_CONFIG.hero.primaryCta}</span>
              <ArrowRight
                className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1.5"
                strokeWidth={2.6}
              />
            </Link>
          </motion.div>

          {/* Supporting tagline directly beneath dominant CTA */}
          <p className="font-[family-name:var(--font-mono-retro)] text-[10px] sm:text-[11.5px] font-bold tracking-[0.22em] text-[#dcf2b4] drop-shadow-[0_1px_4px_rgba(6,20,54,0.45)]">
            {SITE_CONFIG.hero.supportingText}
          </p>

          {/* Secondary CTA */}
          <motion.button
            type="button"
            onClick={onComingSoon}
            whileHover={{ y: -1 }}
            whileTap={{ y: 1 }}
            className="mt-1 inline-flex items-center justify-center border border-[#68bfe8]/85 bg-[#081b44]/92 px-6 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] sm:text-xs font-bold tracking-[0.16em] text-[#f5f4e6] pixel-shadow-dark transition-colors hover:border-[#b5ec6e] hover:text-[#b5ec6e] cursor-pointer"
          >
            {SITE_CONFIG.hero.secondaryCta}
          </motion.button>
        </motion.div>

        {/* Statistics Panel */}
        <div className="mt-10 sm:mt-12 w-full">
          <Statistics />
        </div>
      </div>
    </section>
  );
}
