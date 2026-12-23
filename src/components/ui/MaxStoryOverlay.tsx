"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  Footprints,
  Music,
  Pause,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAbyssStore, type StoryChapter } from "@/store/abyssStore";

const STORY_LINES: Record<StoryChapter, string> = {
  waking:
    "I open my eyes. I'm standing in a place that doesn't feel like Earth. The air is thick, filled with floating ash and a strange crimson glow.",
  looking_up:
    "I look up. Swirling storm clouds and giant floating islands with hanging roots stretch endlessly above me.",
  vecna:
    "Then I see him. Vecna. Suspended high above the ground, tendrils fanning out into the storm. This is his world.",
  music:
    "Suddenly, I hear something. Running Up That Hill — faint at first, cutting straight through the darkness. I turn towards the white clouds.",
  running:
    "Move closer and enter the white clouds ahead. With every step, the music grows louder. Behind me, Vecna is still watching.",
};

function emitVirtualKey(code: string, down: boolean) {
  window.dispatchEvent(new CustomEvent("abyss-virtual-key", { detail: { code, down } }));
}

function PadButton({
  code,
  label,
  children,
}: {
  code: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={() => emitVirtualKey(code, true)}
      onPointerUp={() => emitVirtualKey(code, false)}
      onPointerLeave={() => emitVirtualKey(code, false)}
      onPointerCancel={() => emitVirtualKey(code, false)}
      className="flex h-8 w-8 items-center justify-center border border-[#8f5222]/65 bg-[#120603]/82 text-[#f2cfa8] active:bg-[#c9621a] active:text-white transition-colors select-none cursor-pointer touch-none"
    >
      {children}
    </button>
  );
}

export function MaxStoryOverlay() {
  const isWorldReady = useAbyssStore((s) => s.isWorldReady);
  const chapter = useAbyssStore((s) => s.chapter);
  const isStoryAuto = useAbyssStore((s) => s.isStoryAuto);
  const isRunning = useAbyssStore((s) => s.isRunning);
  const runProgress = useAbyssStore((s) => s.runProgress);
  const audioEnabled = useAbyssStore((s) => s.audioEnabled);
  const audioBlocked = useAbyssStore((s) => s.audioBlocked);
  const reducedEffects = useAbyssStore((s) => s.reducedEffects);
  const escaped = useAbyssStore((s) => s.escaped);

  const setRunning = useAbyssStore((s) => s.setRunning);
  const requestLook = useAbyssStore((s) => s.requestLook);
  const triggerSkipToRun = useAbyssStore((s) => s.triggerSkipToRun);
  const triggerReplayStory = useAbyssStore((s) => s.triggerReplayStory);
  const toggleAudio = useAbyssStore((s) => s.toggleAudio);
  const setAudioEnabled = useAbyssStore((s) => s.setAudioEnabled);
  const toggleReducedEffects = useAbyssStore((s) => s.toggleReducedEffects);

  const isWaking = chapter === "waking" && isStoryAuto;
  const volPercent = Math.round(18 + Math.pow(Math.max(0, Math.min(1, runProgress)), 1.25) * 82);

  // Never display story subtitles or world HUD until Vecna & the 3D scene have fully loaded
  if (!isWorldReady) return null;

  return (
    <>
      {/* Subtle cinematic vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 42%, rgba(10, 4, 2, 0.48) 84%, rgba(4, 1, 1, 0.82) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Eyelid-blink wake-up fade */}
      <motion.div
        animate={{ opacity: isWaking ? 0.52 : 0 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className="pointer-events-none fixed inset-0 z-20 bg-[#050202]"
        aria-hidden="true"
      />

      {/* Luminous WHITE CLOUD bloom right as Max enters/touches the exit clouds */}
      {runProgress > 0.7 && !escaped && (
        <div
          className="pointer-events-none fixed inset-0 z-20 transition-opacity"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255,255,255,0.96) 0%, rgba(226,240,255,0.72) 55%, rgba(255,140,86,0.22) 100%)",
            opacity: Math.min(0.95, (runProgress - 0.7) * 3.1),
          }}
          aria-hidden="true"
        />
      )}

      {/* Top Navigation & Audio Status */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[#a86228]/55 bg-[#120603]/80 px-3.5 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.18em] text-[#f5dcc0] backdrop-blur-md transition-colors hover:border-[#ff9d3b] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>HOME</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 border border-[#7d471d]/45 bg-[#120603]/70 px-3 py-2 backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#ff7a36] shadow-[0_0_8px_rgba(255,122,54,0.95)] animate-pulse"
              aria-hidden="true"
            />
            <span className="font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.2em] text-[#e8ba8b]">
              THE ABYSS · MAX&apos;S POV
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            title="Toggle Kate Bush — Running Up That Hill"
            className={`inline-flex items-center gap-1.5 border px-3 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] backdrop-blur-md transition-colors cursor-pointer ${
              audioEnabled
                ? "border-[#ff9b3d]/85 bg-[#361706]/85 text-[#ffe3bf]"
                : "border-[#7d471d]/55 bg-[#120603]/75 text-[#d4a97d] hover:border-[#c9762e] hover:text-white"
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">
              {audioEnabled ? `♫ ${volPercent}%` : "MUTED"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleReducedEffects}
            className={`inline-flex items-center gap-1.5 border px-3 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] backdrop-blur-md transition-colors cursor-pointer ${
              reducedEffects
                ? "border-[#ff9b3d]/85 bg-[#361706]/85 text-[#ffe3bf]"
                : "border-[#7d471d]/55 bg-[#120603]/75 text-[#d4a97d] hover:border-[#c9762e] hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{reducedEffects ? "FX LOW" : "FX HIGH"}</span>
          </button>

          <button
            type="button"
            onClick={triggerReplayStory}
            className="inline-flex items-center gap-1.5 border border-[#7d471d]/55 bg-[#120603]/75 px-3 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] text-[#d4a97d] backdrop-blur-md transition-colors hover:border-[#c9762e] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">STORY</span>
          </button>
        </div>
      </div>

      {/* Autoplay unlock pill if browser blocks initial song playback */}
      {audioEnabled && audioBlocked && !escaped && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => setAudioEnabled(true)}
            className="inline-flex items-center gap-2 border border-[#ffad59] bg-[#2a0f04]/92 px-4 py-2 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.18em] text-[#fff0d9] shadow-[0_0_24px_rgba(255,140,42,0.45)] animate-pulse cursor-pointer"
          >
            <Music className="h-3.5 w-3.5" />
            <span>TAP TO PLAY &ldquo;RUNNING UP THAT HILL&rdquo;</span>
          </button>
        </div>
      )}

      {/* Story Narration Subtitles */}
      <AnimatePresence mode="wait">
        {!escaped && (
          <motion.div
            key={chapter}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.65 }}
            className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-6 ${
              isStoryAuto ? "bottom-16" : "bottom-[118px]"
            }`}
          >
            <p className="max-w-2xl text-center font-serif italic text-[14.5px] sm:text-[17px] leading-relaxed text-[#fff0d9]/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              &ldquo;{STORY_LINES[chapter]}&rdquo;
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip button always visible while a story or intro animation is playing */}
      {isStoryAuto && !escaped && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            type="button"
            onClick={triggerSkipToRun}
            className="inline-flex items-center gap-2 border border-[#ffad59]/85 bg-[#240d04]/90 px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.2em] text-[#fff0d9] shadow-[0_0_20px_rgba(255,140,42,0.3)] backdrop-blur-sm transition-colors hover:border-white hover:bg-[#471b08] cursor-pointer"
          >
            <span>SKIP</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* On-screen 3D Movement Pad (Bottom-Left) for click/touch up/down/left/right */}
      {!isStoryAuto && !escaped && (
        <div className="fixed bottom-5 left-5 z-30 flex items-end gap-3">
          {/* Up/Down/Left/Right directional pad */}
          <div className="grid grid-cols-3 gap-1">
            <div />
            <PadButton code="KeyW" label="Move forward">
              <ArrowUp className="h-3.5 w-3.5" />
            </PadButton>
            <div />
            <PadButton code="KeyA" label="Move left">
              <ArrowLeft className="h-3.5 w-3.5" />
            </PadButton>
            <PadButton code="KeyS" label="Move backward">
              <ArrowDown className="h-3.5 w-3.5" />
            </PadButton>
            <PadButton code="KeyD" label="Move right">
              <ArrowRight className="h-3.5 w-3.5" />
            </PadButton>
          </div>

          {/* Vertical Float UP / DOWN controls */}
          <div className="flex flex-col gap-1">
            <PadButton code="VirtualUp" label="Float up">
              <ChevronUp className="h-3.5 w-3.5" />
            </PadButton>
            <PadButton code="VirtualDown" label="Float down">
              <ChevronDown className="h-3.5 w-3.5" />
            </PadButton>
          </div>
        </div>
      )}

      {/* Interactive Controls Bar (Bottom-Center) */}
      {!isStoryAuto && !escaped && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 max-w-[calc(100vw-1.5rem)]"
        >
          {/* Proximity bar to White Cloud Exit Portal + live music swell */}
          <div className="flex items-center gap-2.5 w-60 sm:w-72">
            <span className="font-[family-name:var(--font-mono-retro)] text-[9px] tracking-[0.14em] text-[#d99d66]">
              VECNA
            </span>
            <div className="relative h-1.5 flex-1 bg-[#2b1408] overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#b84a18] via-[#ff9d42] to-[#ffffff] transition-all duration-100"
                style={{ width: `${Math.round(runProgress * 100)}%` }}
              />
            </div>
            <span className="font-[family-name:var(--font-mono-retro)] text-[9px] tracking-[0.14em] text-[#e8f3ff]">
              EXIT CLOUDS
            </span>
          </div>

          <div className="flex items-center gap-1.5 border border-[#7d471d]/60 bg-[#120603]/84 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => requestLook("vecna")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] text-[#f0caa0] hover:bg-[#2b1206] hover:text-white cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>VECNA</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isRunning) requestLook("rift");
                setRunning(!isRunning);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.15em] transition-colors cursor-pointer ${
                isRunning
                  ? "bg-[#c9621a] text-white shadow-[0_0_16px_rgba(255,140,42,0.55)]"
                  : "bg-[#6b2e0e] text-[#ffe6c7] hover:bg-[#a64b17]"
              }`}
            >
              {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Footprints className="h-3.5 w-3.5" />}
              <span>{isRunning ? "PAUSE" : "RUN TO EXIT"}</span>
            </button>

            <button
              type="button"
              onClick={() => requestLook("rift")}
              className="px-3 py-1.5 font-[family-name:var(--font-mono-retro)] text-[10px] tracking-[0.14em] text-[#dceeff] hover:bg-[#2b1206] hover:text-white cursor-pointer"
            >
              CLOUDS
            </button>
          </div>
          <span className="hidden sm:inline font-[family-name:var(--font-mono-retro)] text-[8.5px] tracking-[0.16em] text-[#c7956a]/85">
            WASD / ARROWS MOVE · SPACE / E UP · SHIFT / Q DOWN · DRAG TO LOOK
          </span>
        </motion.div>
      )}

      {/* Escaped Screen after entering/touching the White Exit Clouds */}
      <AnimatePresence>
        {escaped && (
          <motion.div
            key="escaped-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#eaf4ff] via-[#d2e6ff] to-[#f8fbff] px-6 text-center text-[#0b1b36]"
          >
            <span className="font-[family-name:var(--font-mono-retro)] text-[10px] font-bold tracking-[0.38em] text-[#35629a]">
              THROUGH THE WHITE CLOUDS
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-pixel)] text-[clamp(1.8rem,4.5vw,3.4rem)] tracking-[0.12em] text-[#0b1f40]">
              YOU MADE IT OUT.
            </h2>
            <p className="mt-3 max-w-md font-serif italic text-base text-[#2b4466]">
              &ldquo;The music carried me straight through the clouds into the light — but behind me, in the dark, Vecna is still waiting.&rdquo;
            </p>
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={triggerReplayStory}
                className="border border-[#0e2d5c] bg-[#0e2d5c] px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.18em] text-white hover:bg-[#19427d] cursor-pointer"
              >
                ENTER AGAIN
              </button>
              <Link
                href="/"
                className="border border-[#0e2d5c]/60 bg-white/80 px-5 py-2.5 font-[family-name:var(--font-mono-retro)] text-[11px] font-bold tracking-[0.18em] text-[#0e2d5c] hover:bg-white"
              >
                HOME
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
