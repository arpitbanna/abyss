"use client";

import { create } from "zustand";

export type StoryChapter =
  | "waking"
  | "looking_up"
  | "vecna"
  | "music"
  | "running";

/** World coordinates of the volumetric White Cloud Exit Portal */
export const EXIT_CLOUD_POS = { x: 0, y: 7.2, z: 68 } as const;
export const EXIT_CLOUD_TRIGGER_RADIUS = 10.5;

interface MaxAbyssState {
  isWorldReady: boolean;
  chapter: StoryChapter;
  isStoryAuto: boolean;
  isRunning: boolean;
  runProgress: number; // 0 (far / near Vecna) -> 1 (touching white exit clouds)
  playerPos: [number, number, number];
  lookTargetRequest: "vecna" | "rift" | null;
  lookNonce: number;
  replayNonce: number;
  skipNonce: number;
  audioEnabled: boolean;
  audioBlocked: boolean;
  usingCustomMp3: boolean;
  reducedEffects: boolean;
  escaped: boolean;

  setWorldReady: (ready: boolean) => void;
  setChapter: (ch: StoryChapter) => void;
  setStoryAuto: (auto: boolean) => void;
  setRunning: (running: boolean) => void;
  setRunProgress: (p: number) => void;
  setPlayerPos: (pos: [number, number, number]) => void;
  setEscaped: (escaped: boolean) => void;
  setAudioBlocked: (blocked: boolean) => void;
  requestLook: (dir: "vecna" | "rift") => void;
  triggerSkipToRun: () => void;
  triggerReplayStory: () => void;
  resetSession: () => void;
  toggleAudio: () => void;
  setAudioEnabled: (enabled: boolean) => void;
  setUsingCustomMp3: (val: boolean) => void;
  toggleReducedEffects: () => void;
}

export const useAbyssStore = create<MaxAbyssState>((set) => ({
  isWorldReady: false,
  chapter: "waking",
  isStoryAuto: true,
  isRunning: false,
  runProgress: 0,
  playerPos: [0, 1.85, 14],
  lookTargetRequest: null,
  lookNonce: 0,
  replayNonce: 0,
  skipNonce: 0,
  audioEnabled: true,
  audioBlocked: false,
  usingCustomMp3: true,
  reducedEffects: false,
  escaped: false,

  setWorldReady: (isWorldReady) => set({ isWorldReady }),
  setChapter: (chapter) => set({ chapter }),
  setStoryAuto: (isStoryAuto) => set({ isStoryAuto }),
  setRunning: (isRunning) => set({ isRunning }),
  setRunProgress: (runProgress) => set({ runProgress }),
  setPlayerPos: (playerPos) => set({ playerPos }),
  setEscaped: (escaped) => set({ escaped }),
  setAudioBlocked: (audioBlocked) => set({ audioBlocked }),
  requestLook: (dir) =>
    set((s) => ({
      lookTargetRequest: dir,
      lookNonce: s.lookNonce + 1,
      isStoryAuto: false,
    })),
  triggerSkipToRun: () =>
    set((s) => ({
      chapter: "running",
      isStoryAuto: false,
      escaped: false,
      skipNonce: s.skipNonce + 1,
    })),
  triggerReplayStory: () =>
    set((s) => ({
      chapter: "waking",
      isStoryAuto: true,
      isRunning: false,
      runProgress: 0,
      playerPos: [0, 1.85, 14],
      escaped: false,
      lookTargetRequest: null,
      replayNonce: s.replayNonce + 1,
    })),
  resetSession: () =>
    set({
      isWorldReady: false,
      chapter: "waking",
      isStoryAuto: true,
      isRunning: false,
      runProgress: 0,
      playerPos: [0, 1.85, 14],
      escaped: false,
      lookTargetRequest: null,
      audioBlocked: false,
    }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setUsingCustomMp3: (usingCustomMp3) => set({ usingCustomMp3 }),
  toggleReducedEffects: () =>
    set((s) => ({ reducedEffects: !s.reducedEffects })),
}));
