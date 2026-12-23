"use client";

import React, { Component, useEffect, useState } from "react";
import Link from "next/link";
import { useProgress } from "@react-three/drei";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { useAbyssStore } from "@/store/abyssStore";
import { useMaxMusic } from "@/hooks/useMaxMusic";
import { AbyssScene } from "./AbyssScene";
import { MaxStoryOverlay } from "@/components/ui/MaxStoryOverlay";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: Error) {
    console.error("[AbyssScene ErrorBoundary]", err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0402] px-6 text-center text-[#f5dec4]">
          <AlertTriangle className="mb-4 h-8 w-8 text-[#ff7a36]" />
          <h1 className="font-[family-name:var(--font-pixel)] text-xl tracking-[0.1em]">
            FAILED TO LOAD VECNA
          </h1>
          <p className="mt-3 max-w-md font-[family-name:var(--font-mono-retro)] text-xs text-[#c99b70]">
            The 3D dimension encountered an error loading WebGL assets. Try reloading or return home.
          </p>
          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="border border-[#ff9d3b] bg-[#59230b] px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] tracking-[0.16em] text-white cursor-pointer"
            >
              RETRY
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-[#c9762e] bg-[#1e0a04] px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] tracking-[0.16em] text-[#ffe5c4]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>HOME</span>
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Fully opaque loading screen that stays locked visible until `isWorldReady === true`
 * (meaning `vecna.glb` has downloaded, mounted, normalized, and started its idle animation).
 */
function ModelLoaderOverlay() {
  const isWorldReady = useAbyssStore((s) => s.isWorldReady);
  const { progress } = useProgress();
  const [pulsePct, setPulsePct] = useState(4);

  useEffect(() => {
    if (isWorldReady) return;
    const id = setInterval(() => {
      setPulsePct((p) => (p < 90 ? p + Math.max(1, (90 - p) * 0.08) : p));
    }, 350);
    return () => clearInterval(id);
  }, [isWorldReady]);

  if (isWorldReady) return null;

  const displayPct = Math.round(
    progress > 0 ? Math.max(progress, pulsePct * 0.35) : pulsePct
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060201] px-6 text-center">
      <div className="pointer-events-none absolute top-5 left-5">
        <Link
          href="/"
          className="pointer-events-auto inline-flex items-center gap-2 border border-[#7d471d]/60 bg-[#140703] px-3.5 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.18em] text-[#e8ba8b] hover:border-[#ff9d3b] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>HOME</span>
        </Link>
      </div>

      <span className="h-2.5 w-2.5 rounded-full bg-[#ff8c3a] shadow-[0_0_24px_rgba(255,140,58,0.95)] animate-ping" />
      <h2 className="mt-6 font-[family-name:var(--font-pixel)] text-lg sm:text-2xl tracking-[0.16em] text-[#fff0db]">
        AWAKENING THE ABYSS
      </h2>
      <p className="mt-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.28em] text-[#d99d66]">
        {progress > 0
          ? `SUMMONING VECNA · ${Math.round(progress)}%`
          : "SUMMONING VECNA & DIMENSION X..."}
      </p>

      <div className="mt-5 h-1.5 w-64 max-w-[80vw] bg-[#241006] overflow-hidden border border-[#5e2d10]/60">
        <div
          className="h-full bg-gradient-to-r from-[#b84a18] via-[#ff9d3b] to-[#ffd28f] transition-all duration-300"
          style={{ width: `${Math.min(96, displayPct)}%` }}
        />
      </div>
      <p className="mt-3 font-[family-name:var(--font-mono-retro)] text-[9px] tracking-[0.2em] text-[#9e6e44]">
        LOADING 3D REALM (~9.4 MB) · PLEASE WAIT
      </p>
    </div>
  );
}

export function AbyssExperience() {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const resetSession = useAbyssStore((s) => s.resetSession);

  useMaxMusic();

  useEffect(() => {
    setWebglReady(detectWebGL());
    return () => {
      // Reset session state cleanly when navigating away from /clubs or /abyss
      resetSession();
    };
  }, [resetSession]);

  if (webglReady === null) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#060201] text-[#e8c6a8]">
        <span className="h-2 w-2 rounded-full bg-[#ff8c3a] shadow-[0_0_16px_rgba(255,140,58,0.95)] animate-ping" />
        <p className="mt-4 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.3em] text-[#cc9a6e]">
          ENTERING THE ABYSS...
        </p>
      </div>
    );
  }

  if (!webglReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060201] px-6 text-center text-[#f5dec4]">
        <AlertTriangle className="mb-4 h-8 w-8 text-[#ff7a36]" />
        <h1 className="font-[family-name:var(--font-pixel)] text-xl tracking-[0.1em]">
          WEBGL REQUIRED
        </h1>
        <Link
          href="/"
          className="mt-6 border border-[#c9762e] bg-[#1e0a04] px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] tracking-[0.16em]"
        >
          ← HOME
        </Link>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060201] select-none">
      <SceneErrorBoundary>
        <AbyssScene />
      </SceneErrorBoundary>
      <MaxStoryOverlay />
      <ModelLoaderOverlay />
    </div>
  );
}
