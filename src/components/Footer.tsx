import Link from "next/link";
import { SITE_CONFIG } from "@/data/site-config";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#1e4278]/45 bg-[#05102b] px-4 py-5 sm:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex flex-col items-center sm:items-start gap-0.5">
          <span className="font-[family-name:var(--font-pixel)] text-xs tracking-[0.08em] text-[#e6f3fc]">
            {SITE_CONFIG.brand.name}
          </span>
          <span className="font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] text-[#78a6cc]">
            {SITE_CONFIG.brand.institution}
          </span>
        </div>

        <div className="flex items-center gap-5">
          <Link
            href="/clubs"
            className="font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.16em] text-[#b5ec6e] transition-opacity hover:opacity-80"
          >
            EXPLORE CLUBS →
          </Link>
          <span className="font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.1em] text-[#5e87ad]">
            © {new Date().getFullYear()} NST EVENTS
          </span>
        </div>
      </div>
    </footer>
  );
}
