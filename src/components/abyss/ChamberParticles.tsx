"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom } from "@/lib/noise";

interface ChamberParticlesProps {
  reducedEffects: boolean;
}

function makeSoftDot(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,220,175,0.62)");
  g.addColorStop(1, "rgba(255,150,70,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

export function ChamberParticles({ reducedEffects }: ChamberParticlesProps) {
  const dustRef = useRef<THREE.Points>(null);
  const embersRef = useRef<THREE.Points>(null);

  const dustCount = reducedEffects ? 200 : 540;
  const emberCount = reducedEffects ? 80 : 220;
  const sprite = useMemo(() => makeSoftDot(), []);

  const { dustGeo, dustDrift } = useMemo(() => {
    const rng = createSeededRandom(321);
    const pos = new Float32Array(dustCount * 3);
    const drift = new Float32Array(dustCount * 2);
    for (let i = 0; i < dustCount; i++) {
      const a = rng() * Math.PI * 2;
      const r = rng() * 26;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.5 + rng() * 26;
      pos[i * 3 + 2] = Math.sin(a) * r;
      drift[i * 2] = 0.14 + rng() * 0.35;
      drift[i * 2 + 1] = rng() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { dustGeo: g, dustDrift: drift };
  }, [dustCount]);

  const { emberGeo, emberSpeed } = useMemo(() => {
    const rng = createSeededRandom(654);
    const pos = new Float32Array(emberCount * 3);
    const spd = new Float32Array(emberCount * 2);
    for (let i = 0; i < emberCount; i++) {
      const a = rng() * Math.PI * 2;
      const r = 4 + rng() * 22;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.2 + rng() * 22;
      pos[i * 3 + 2] = Math.sin(a) * r;
      spd[i * 2] = 0.5 + rng() * 1.1;
      spd[i * 2 + 1] = rng() * Math.PI * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { emberGeo: g, emberSpeed: spd };
  }, [emberCount]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (dustRef.current) {
      const attr = dustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let y = attr.getY(i) - dustDrift[i * 2] * 0.32 * dt;
        const x = attr.getX(i) + Math.sin(t * 0.35 + dustDrift[i * 2 + 1]) * 0.14 * dt;
        if (y < 0.2) y = 26;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }

    if (embersRef.current) {
      const attr = embersRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        let y = attr.getY(i) + emberSpeed[i * 2] * dt;
        const x = attr.getX(i) + Math.cos(t * 0.65 + emberSpeed[i * 2 + 1]) * 0.22 * dt;
        if (y > 24) y = 0.3;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }
  });

  useEffect(() => {
    return () => {
      sprite.dispose();
      dustGeo.dispose();
      emberGeo.dispose();
    };
  }, [sprite, dustGeo, emberGeo]);

  return (
    <group name="chamber-particles">
      {/* Warm dusty cavern spores / ash drifting slowly */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          map={sprite}
          color="#d9a573"
          size={0.28}
          sizeAttenuation
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </points>

      {/* Rising burnt-amber glowing embers */}
      <points ref={embersRef} geometry={emberGeo}>
        <pointsMaterial
          map={sprite}
          color="#ff9b3d"
          size={0.36}
          sizeAttenuation
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
