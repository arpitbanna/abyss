"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createChamberTextures } from "@/lib/chamberTextures";
import { useAbyssStore } from "@/store/abyssStore";
import { AbyssSkyWorld } from "./AbyssSkyWorld";
import { AbyssWasteland } from "./AbyssWasteland";
import { VecnaModel } from "./VecnaModel";
import { ChamberParticles } from "./ChamberParticles";

function WastelandLighting({ lightningRef }: { lightningRef: React.MutableRefObject<number> }) {
  const flashLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    if (flashLightRef.current) {
      flashLightRef.current.intensity = lightningRef.current * 4.2;
    }
  });

  return (
    <group>
      {/* Warm dusty amber hemisphere vs deep storm indigo shadow bounce */}
      <ambientLight intensity={0.42} color="#5c3624" />
      <hemisphereLight args={["#e8823c", "#1d1424", 1.15]} />

      {/* Low golden-amber horizon storm key light behind Vecna (Reference 14.20.53.png) */}
      <directionalLight
        position={[18, 22, -45]}
        intensity={2.6}
        color="#ff9942"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={5}
        shadow-camera-far={120}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-bias={-0.0005}
      />

      {/* Cool indigo storm rim light from the Escape Rift side (+Z) */}
      <directionalLight position={[-12, 26, 48]} intensity={1.05} color="#7e94d4" />

      {/* Periodic lightning illumination across the entire open badlands */}
      <directionalLight
        ref={flashLightRef}
        position={[6, 48, 32]}
        intensity={0}
        color="#ffd299"
      />
    </group>
  );
}

/**
 * Open, pillar-free Abyss world combining all 4 reference images:
 * - Real Vecna.glb suspended high in the center
 * - Vast jagged badlands wasteland + colossal skeletal spire
 * - Floating monolith islands + storm clouds + Escape Rift lightning sky
 */
export function AbyssEnvironment() {
  const reducedEffects = useAbyssStore((s) => s.reducedEffects);
  const lightningRef = useRef(0);
  const textures = useMemo(() => createChamberTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  return (
    <group name="open-abyss-max-pov">
      <color attach="background" args={["#120806"]} />
      <fogExp2 attach="fog" args={["#2d160c", 0.0085]} />

      <WastelandLighting lightningRef={lightningRef} />
      <AbyssSkyWorld lightningRef={lightningRef} reducedEffects={reducedEffects} />
      <AbyssWasteland textures={textures} reducedEffects={reducedEffects} />
      <VecnaModel textures={textures} reducedEffects={reducedEffects} />
      <ChamberParticles reducedEffects={reducedEffects} />
    </group>
  );
}
