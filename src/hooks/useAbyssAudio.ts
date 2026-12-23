"use client";

import { useEffect, useRef } from "react";

interface AudioNodes {
  ctx: AudioContext;
  master: GainNode;
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  lfo: OscillatorNode;
  noiseSource: AudioBufferSourceNode;
}

/**
 * Procedural dark atmospheric drone & wind rumble using Web Audio API.
 * Avoids broken external audio dependencies and cleanly respects mute state.
 */
export function useAbyssAudio(enabled: boolean) {
  const nodesRef = useRef<AudioNodes | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (nodesRef.current) {
        const { ctx, master } = nodesRef.current;
        try {
          master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
        } catch {
          // ignore if closed
        }
      }
      return;
    }

    const startOrResume = () => {
      if (nodesRef.current) {
        const { ctx, master } = nodesRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        master.gain.setTargetAtTime(0.22, ctx.currentTime, 0.9);
        return;
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      // Sub bass drone
      const osc1 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(36.7, ctx.currentTime); // D1
      const filter1 = ctx.createBiquadFilter();
      filter1.type = "lowpass";
      filter1.frequency.setValueAtTime(92, ctx.currentTime);
      filter1.Q.setValueAtTime(3.2, ctx.currentTime);
      const gain1 = ctx.createGain();
      gain1.gain.setValueAtTime(0.35, ctx.currentTime);
      osc1.connect(filter1).connect(gain1).connect(master);

      // Fifth harmonic eerie pad
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(55.0, ctx.currentTime); // A1
      const filter2 = ctx.createBiquadFilter();
      filter2.type = "bandpass";
      filter2.frequency.setValueAtTime(140, ctx.currentTime);
      filter2.Q.setValueAtTime(1.5, ctx.currentTime);
      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(0.18, ctx.currentTime);
      osc2.connect(filter2).connect(gain2).connect(master);

      // Slow breathing LFO modulating drone cutoff
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(32, ctx.currentTime);
      lfo.connect(lfoGain).connect(filter1.frequency);

      // Filtered wind / cavern rumble noise buffer
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.setValueAtTime(185, ctx.currentTime);
      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.32, ctx.currentTime);
      noiseSource.connect(windFilter).connect(windGain).connect(master);

      osc1.start();
      osc2.start();
      lfo.start();
      noiseSource.start();

      master.gain.setTargetAtTime(0.22, ctx.currentTime, 1.4);

      nodesRef.current = { ctx, master, osc1, osc2, lfo, noiseSource };
    };

    startOrResume();
  }, [enabled]);

  useEffect(() => {
    return () => {
      if (nodesRef.current) {
        const { ctx, osc1, osc2, lfo, noiseSource } = nodesRef.current;
        try {
          osc1.stop();
          osc2.stop();
          lfo.stop();
          noiseSource.stop();
          ctx.close().catch(() => {});
        } catch {
          // ignore cleanup errors
        }
        nodesRef.current = null;
      }
    };
  }, []);
}
