"use client";

import { useEffect, useRef } from "react";
import { useAbyssStore } from "@/store/abyssStore";

const CUSTOM_TRACK_URL = "/assets/audio/running-up-that-hill.mp3";

/**
 * Plays Kate Bush's "Running Up That Hill" from `public/assets/audio/running-up-that-hill.mp3`.
 *
 * Guarantees:
 * - Waits until `isWorldReady` so music never plays awkwardly over the loading screen.
 * - Volume scales dynamically with real 3D proximity to the white exit clouds (18% -> 100%).
 * - Immediately pauses, resets `currentTime = 0`, and releases audio when leaving the route,
 *   switching screens, closing the page, or backgrounding the tab!
 */
export function useMaxMusic() {
  const isWorldReady = useAbyssStore((s) => s.isWorldReady);
  const audioEnabled = useAbyssStore((s) => s.audioEnabled);
  const chapter = useAbyssStore((s) => s.chapter);
  const runProgress = useAbyssStore((s) => s.runProgress);
  const escaped = useAbyssStore((s) => s.escaped);
  const setUsingCustomMp3 = useAbyssStore((s) => s.setUsingCustomMp3);
  const setAudioBlocked = useAbyssStore((s) => s.setAudioBlocked);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const getTargetVolume = () => {
    if (!audioEnabled || !isWorldReady) return 0;
    if (escaped) return 0.92;
    const proximityBoost = Math.pow(Math.max(0, Math.min(1, runProgress)), 1.25);
    const storyFloor =
      chapter === "waking"
        ? 0.1
        : chapter === "looking_up"
        ? 0.15
        : chapter === "vecna"
        ? 0.2
        : chapter === "music"
        ? 0.36
        : 0.22;
    return Math.min(1, Math.max(storyFloor, 0.18 + proximityBoost * 0.82));
  };

  useEffect(() => {
    const audio = new Audio(CUSTOM_TRACK_URL);
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0;
    audioRef.current = audio;

    const stopImmediately = () => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // ignore if already released
      }
    };

    const tryPlay = () => {
      const state = useAbyssStore.getState();
      if (!state.isWorldReady || !state.audioEnabled || document.hidden) return;
      audio.volume = Math.max(0, Math.min(1, getTargetVolume()));
      audio
        .play()
        .then(() => {
          setUsingCustomMp3(true);
          setAudioBlocked(false);
        })
        .catch(() => {
          setAudioBlocked(true);
        });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        audio.pause();
      } else {
        tryPlay();
      }
    };

    const onGesture = () => {
      if (audio.paused && useAbyssStore.getState().isWorldReady && useAbyssStore.getState().audioEnabled) {
        tryPlay();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", stopImmediately);
    window.addEventListener("beforeunload", stopImmediately);
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", stopImmediately);
      window.removeEventListener("beforeunload", stopImmediately);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      stopImmediately();
      audio.src = "";
      audio.load();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setUsingCustomMp3, setAudioBlocked]);

  // Trigger playback & scale loudness dynamically once world is ready
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isWorldReady || !audioEnabled || document.hidden) {
      audio.pause();
      return;
    }

    audio.volume = Math.max(0, Math.min(1, getTargetVolume()));
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setUsingCustomMp3(true);
          setAudioBlocked(false);
        })
        .catch(() => {
          setAudioBlocked(true);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWorldReady, audioEnabled, chapter, runProgress, escaped]);
}
