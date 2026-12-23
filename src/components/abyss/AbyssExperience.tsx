"use client";

import React, { Component, useEffect, useState } from "react";
import Link from "next/link";
import { useProgress } from "@react-three/drei";
import { ArrowLeft, AlertTriangle } from "lucide-react";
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
            RENDERER UNAVAILABLE
          </h1>
          <p className="mt-3 max-w-md font-[family-name:var(--font-mono-retro)] text-xs text-[#c99b70]">
            The 3D dimension could not initialize in this browser context.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 border border-[#c9762e] bg-[#1e0a04] px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] tracking-[0.16em] text-[#ffe5c4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>HOME</span>
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}

function ModelLoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;
  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#080302]/95 text-center transition-opacity">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff8c3a] shadow-[0_0_20px_rgba(255,140,58,0.95)] animate-ping" />
      <p className="mt-5 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.34em] text-[#e6b37d]">
        AWAKENING VECNA&apos;S REALM · {Math.round(progress)}%
      </p>
      <div className="mt-3 h-1 w-48 bg-[#2b1408] overflow-hidden">
        <div
          className="h-full bg-[#ff993b] transition-all duration-150"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  );
}

export function AbyssExperience() {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  useMaxMusic();

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  if (webglReady === null) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#080302] text-[#e8c6a8]">
        <span className="h-2 w-2 rounded-full bg-[#ff8c3a] shadow-[0_0_16px_rgba(255,140,58,0.95)] animate-ping" />
        <p className="mt-4 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.3em] text-[#cc9a6e]">
          ENTERING THE ABYSS...
        </p>
      </div>
    );
  }

  if (!webglReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080302] px-6 text-center text-[#f5dec4]">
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
    <div className="relative h-screen w-screen overflow-hidden bg-[#080302] select-none">
      <SceneErrorBoundary>
        <AbyssScene />
      </SceneErrorBoundary>
      <ModelLoaderOverlay />
      <MaxStoryOverlay />
    </div>
  );
}
