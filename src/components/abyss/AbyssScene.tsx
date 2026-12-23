"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useAbyssStore } from "@/store/abyssStore";
import { AbyssEnvironment } from "./AbyssEnvironment";
import { MaxPovController } from "@/components/camera/MaxPovController";

export function AbyssScene() {
  const reducedEffects = useAbyssStore((s) => s.reducedEffects);

  return (
    <Canvas
      shadows={reducedEffects ? false : "percentage"}
      dpr={reducedEffects ? [1, 1] : [1, 1.75]}
      camera={{ fov: 56, near: 0.2, far: 300, position: [0, 1.85, 14] }}
      gl={{
        antialias: !reducedEffects,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.32,
      }}
      className="h-full w-full block cursor-grab active:cursor-grabbing"
    >
      <Suspense fallback={null}>
        <AbyssEnvironment />
      </Suspense>
      <MaxPovController />
    </Canvas>
  );
}
