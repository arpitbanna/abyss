"use client";

import dynamic from "next/dynamic";

const AbyssExperience = dynamic(
  () =>
    import("@/components/abyss/AbyssExperience").then((m) => m.AbyssExperience),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#050103] text-[#e8c6c3]">
        <span className="h-2 w-2 rounded-full bg-[#e63e38] shadow-[0_0_14px_rgba(230,62,56,0.95)] animate-ping" />
        <p className="mt-4 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.3em] text-[#b88380]">
          OPENING RIFT TO THE ABYSS...
        </p>
      </div>
    ),
  }
);

export default function ClubsAbyssPage() {
  return <AbyssExperience />;
}
