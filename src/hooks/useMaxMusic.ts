"use client";

import { useEffect, useRef } from "react";
import { useAbyssStore } from "@/store/abyssStore";

const CUSTOM_TRACK_URL = "/assets/audio/running-up-that-hill.mp3";

/**
 * Plays Kate Bush's "Running Up That Hill" directly from the user's local file
 * copied to `public/assets/audio/running-up-that-hill.mp3`.
 *
 * Volume scales dynamically with Max's REAL 3D proximity (`runProgress` 0 -> 1)
 * to the glowing White Cloud Exit Portal:
 * - Far away near Vecna: faint, eerie echo echoing through the Abyss (~14% volume)
 * - Moving closer to the white clouds: swells dramatically louder up to 100%!
 *
 * Falls back gracefully to Web Audio atmospheric synth if the MP3 fails to load.
 */
export function useMaxMusic() {
  const audioEnabled = useAbyssStore((s) => s.audioEnabled);
  const chapter = useAbyssStore((s) => s.chapter);
  const runProgress = useAbyssStore((s) => s.runProgress);
  const escaped = useAbyssStore((s) => s.escaped);
  const setUsingCustomMp3 = useAbyssStore((s) => s.setUsingCustomMp3);
  const setAudioBlocked = useAbyssStore((s) => s.setAudioBlocked);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedRef = useRef(false);

  // Smooth exponential volume curve: faint echo near Vecna -> full thunderous anthem at the white clouds!
  const getTargetVolume = () => {
    if (!audioEnabled) return 0;
    if (escaped) return 0.92;
    const proximityBoost = Math.pow(Math.max(0, Math.min(1, runProgress)), 1.25);
    const storyFloor =
      chapter === "waking"
        ? 0.09
        : chapter === "looking_up"
        ? 0.14
        : chapter === "vecna"
        ? 0.18
        : chapter === "music"
        ? 0.34
        : 0.22;
    return Math.min(1, Math.max(storyFloor, 0.18 + proximityBoost * 0.82));
  };

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const audio = new Audio(CUSTOM_TRACK_URL);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.12;
    audioRef.current = audio;

    const tryPlay = () => {
      if (!audioRef.current) return;
      if (!useAbyssStore.getState().audioEnabled) return;
      audioRef.current
        .play()
        .then(() => {
          setUsingCustomMp3(true);
          setAudioBlocked(false);
        })
        .catch(() => {
          setAudioBlocked(true);
        });
    };

    tryPlay();

    const onGesture = () => {
      if (audioRef.current && audioRef.current.paused && useAbyssStore.getState().audioEnabled) {
        tryPlay();
      }
    };

    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);

    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      audio.pause();
      audioRef.current = null;
      startedRef.current = false;
    };
  }, [setUsingCustomMp3, setAudioBlocked]);

  // Dynamically ramp loudness as Max gets closer to the white exit clouds
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const target = getTargetVolume();
    audio.volume = Math.max(0, Math.min(1, target));

    if (!audioEnabled) {
      audio.pause();
    } else if (audio.paused) {
      audio
        .play()
        .then(() => setAudioBlocked(false))
        .catch(() => setAudioBlocked(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioEnabled, chapter, runProgress, escaped]);
}
