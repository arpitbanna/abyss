"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-config";

interface NavbarProps {
  onComingSoon: () => void;
}

function PixelLogoIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="crisp-pixels shrink-0"
      aria-hidden="true"
    >
      <rect width="16" height="16" fill="#071a3e" />
      <rect x="0.5" y="0.5" width="15" height="15" stroke="#53c2ec" strokeWidth="1" />
      {/* Pixel stylized "N" */}
      <rect x="3" y="3" width="2" height="10" fill="#b5ec6e" />
      <rect x="5" y="5" width="2" height="2" fill="#b5ec6e" />
      <rect x="7" y="7" width="2" height="2" fill="#b5ec6e" />
      <rect x="9" y="9" width="2" height="2" fill="#b5ec6e" />
      <rect x="11" y="3" width="2" height="10" fill="#b5ec6e" />
      {/* Accent highlight pixels */}
      <rect x="3" y="3" width="1" height="2" fill="#e9fcbe" />
      <rect x="12" y="3" width="1" height="2" fill="#e9fcbe" />
    </svg>
  );
}

export function Navbar({ onComingSoon }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-[#6cb8e6]/25 bg-[#0b2154]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label="NST Events Home"
        >
          <div className="transition-transform duration-150 group-hover:scale-105">
            <PixelLogoIcon />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-pixel)] text-sm sm:text-[15px] font-bold tracking-[0.06em] text-[#f5f4e6]">
              {SITE_CONFIG.brand.name}
            </span>
            <span className="mt-1 font-[family-name:var(--font-mono-retro)] text-[9px] tracking-[0.2em] text-[#7cc6ea]">
              {SITE_CONFIG.brand.subtitle}
            </span>
          </div>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-7"
        >
          {SITE_CONFIG.navItems.map((item) =>
            item.isRoute && item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="relative font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.16em] text-[#f5f4e6] transition-colors hover:text-[#b5ec6e] after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:scale-x-0 after:bg-[#b5ec6e] after:transition-transform hover:after:scale-x-100"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={onComingSoon}
                className="font-[family-name:var(--font-mono-retro)] text-[11px] tracking-[0.16em] text-[#c7dff4]/90 transition-colors hover:text-[#7dd3fc] cursor-pointer"
              >
                {item.label}
              </button>
            )
          )}
        </nav>

        {/* Compact nav for lg screens (1024px-1279px) */}
        <nav
          aria-label="Primary navigation compact"
          className="hidden lg:flex xl:hidden items-center gap-4"
        >
          {SITE_CONFIG.navItems.map((item) =>
            item.isRoute && item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.13em] text-[#f5f4e6] transition-colors hover:text-[#b5ec6e]"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={onComingSoon}
                className="font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.13em] text-[#c7dff4]/90 transition-colors hover:text-[#7dd3fc] cursor-pointer"
              >
                {item.label}
              </button>
            )
          )}
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onComingSoon}
            className="border border-[#62bde8]/80 bg-[#081b44] px-3.5 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.14em] text-[#f5f4e6] pixel-shadow-sm transition-all hover:border-[#b5ec6e] hover:text-[#b5ec6e] active:translate-y-[1px] cursor-pointer"
          >
            STUDENT HUB
          </button>
          <button
            type="button"
            onClick={onComingSoon}
            className="border border-[#07193a] bg-[#b5ec6e] px-4 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.14em] text-[#071a3e] pixel-shadow-sm transition-all hover:bg-[#c6f586] hover:-translate-y-[1px] active:translate-y-[1px] cursor-pointer"
          >
            SIGN IN
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex lg:hidden items-center justify-center border border-[#5aa7d4]/60 bg-[#081b44] p-2 text-[#e6f3fc] transition-colors hover:border-[#b5ec6e] hover:text-[#b5ec6e] cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#6cb8e6]/20 bg-[#081a40]/97 backdrop-blur-lg lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {SITE_CONFIG.navItems.map((item) =>
                item.isRoute && item.href ? (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border border-[#b5ec6e]/30 bg-[#0e2a5c]/60 px-3.5 py-2.5 font-[family-name:var(--font-mono-retro)] text-xs font-bold tracking-[0.16em] text-[#b5ec6e]"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onComingSoon();
                    }}
                    className="w-full px-3.5 py-2.5 text-left font-[family-name:var(--font-mono-retro)] text-xs tracking-[0.16em] text-[#d6e9f8] transition-colors hover:bg-[#102d63]/60 hover:text-[#7dd3fc] cursor-pointer"
                  >
                    {item.label}
                  </button>
                )
              )}

              <div className="mt-3 flex flex-col sm:flex-row gap-2.5 border-t border-[#6cb8e6]/20 pt-3 md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onComingSoon();
                  }}
                  className="flex-1 border border-[#62bde8]/80 bg-[#081b44] px-4 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.14em] text-[#f5f4e6] cursor-pointer"
                >
                  STUDENT HUB
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onComingSoon();
                  }}
                  className="flex-1 border border-[#07193a] bg-[#b5ec6e] px-4 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.14em] text-[#071a3e] cursor-pointer"
                >
                  SIGN IN
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
