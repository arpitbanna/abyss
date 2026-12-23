"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom, fbm2D, ridgedNoise2D } from "@/lib/noise";
import type { ChamberTextureSet } from "@/lib/chamberTextures";
import { ExitCloudPortal } from "./ExitCloudPortal";

interface AbyssWastelandProps {
  textures: ChamberTextureSet;
  reducedEffects: boolean;
}

export function getWastelandHeight(x: number, z: number): number {
  const distVecna = Math.hypot(x, z + 8);
  const macro = (fbm2D(x * 0.015 + 9.2, z * 0.015 - 4.7, 4) - 0.5) * 8.5;
  const ridges = (ridgedNoise2D(x * 0.032 + 2.1, z * 0.032 + 1.4, 4) - 0.45) * 5.8;
  const detail = (fbm2D(x * 0.12, z * 0.12, 3) - 0.5) * 0.9;

  const onRunCorridor = z > -16 && z < 84 ? Math.max(0, 1 - Math.abs(x) / 14) : 0;
  const arenaFlat = Math.max(0, 1 - distVecna / 18);
  const flatFactor = Math.max(onRunCorridor * 0.86, arenaFlat * 0.9);
  const flankRise = Math.pow(THREE.MathUtils.clamp((Math.abs(x) - 24) / 55, 0, 1), 1.8) * 14;

  return (macro + ridges * 0.65 + detail) * (1 - flatFactor) + flankRise;
}

function makeCraggyIsland(seed: number, detail = 2) {
  const geo = new THREE.DodecahedronGeometry(1, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = fbm2D(v.x * 2.1 + seed, v.z * 2.1 + v.y * 1.4, 3);
    const taperBottom = v.y < 0 ? 1 + v.y * 0.58 : 0.95;
    v.x *= (0.72 + n * 0.55) * Math.max(0.24, taperBottom);
    v.z *= (0.72 + n * 0.55) * Math.max(0.24, taperBottom);
    v.y *= 1.45 + n * 0.65;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeCurvedSpike(height: number, baseR: number, curveOffset: number, seed: number) {
  const geo = new THREE.ConeGeometry(baseR, height, 10, 14);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(y / height, 0, 1);
    const ridge = 1 + Math.sin(Math.atan2(z, x) * 5 + seed) * 0.22 * (1 - t);
    x = x * ridge + Math.pow(t, 1.75) * curveOffset;
    z = z * ridge;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeBranchTube(points: THREE.Vector3[], r1: number, r2: number, segs = 22) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, segs, 1, 7, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = curve.getPointAt(t);
    const r = THREE.MathUtils.lerp(r1, r2, t);
    for (let j = 0; j < 8; j++) {
      const idx = i * 8 + j;
      pos.setXYZ(
        idx,
        c.x + (pos.getX(idx) - c.x) * r,
        c.y + (pos.getY(idx) - c.y) * r,
        c.z + (pos.getZ(idx) - c.z) * r
      );
    }
  }
  geo.computeVertexNormals();
  return geo;
}

const MIST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MIST_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
  }
  void main() {
    float radial = 1.0 - smoothstep(0.18, 0.5, length(vUv - 0.5));
    float n = noise(vUv * 5.0 + vec2(uTime * 0.04, -uTime * 0.03)) * 0.65 + noise(vUv * 10.0 - uTime * 0.025) * 0.35;
    gl_FragColor = vec4(0.68, 0.16, 0.10, radial * n * 0.36);
  }
`;

export function AbyssWasteland({ textures, reducedEffects }: AbyssWastelandProps) {
  const islandsRef = useRef<THREE.InstancedMesh>(null);
  const hangingRootsRef = useRef<THREE.InstancedMesh>(null);
  const rockSpireRef = useRef<THREE.InstancedMesh>(null);
  const spikesRef = useRef<THREE.InstancedMesh>(null);
  const needleRef = useRef<THREE.InstancedMesh>(null);
  const mistMatRef = useRef<THREE.ShaderMaterial>(null);

  const mistUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const terrainGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(340, 340, 150, 150);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getWastelandHeight(x, z);
      pos.setY(i, y);
      const elev = THREE.MathUtils.clamp((y + 3) / 18, 0, 1);
      colors[i * 3] = 0.44 + elev * 0.26;
      colors[i * 3 + 1] = 0.24 + elev * 0.15;
      colors[i * 3 + 2] = 0.16 + elev * 0.1;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  // Colossal skeletal hand-like organic spire looming behind Vecna
  const clawSpireGeos = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const baseZ = -26;
    [
      { ox: -5.8, tx: -11.5, mx: -13.2, h: 34, r1: 2.2, r2: 0.45 },
      { ox: -3.2, tx: -6.2, mx: -8.6, h: 42, r1: 2.5, r2: 0.48 },
      { ox: -0.6, tx: -0.8, mx: -2.4, h: 48, r1: 2.6, r2: 0.5 },
      { ox: 2.4, tx: 5.5, mx: 8.2, h: 43, r1: 2.45, r2: 0.46 },
      { ox: 5.2, tx: 10.8, mx: 13.0, h: 35, r1: 2.2, r2: 0.42 },
    ].forEach((f, i) => {
      const sy = getWastelandHeight(f.ox, baseZ) - 1.5;
      geos.push(
        makeBranchTube(
          [
            new THREE.Vector3(f.ox * 0.65, sy, baseZ),
            new THREE.Vector3(f.mx, sy + f.h * 0.42, baseZ + (i % 2 === 0 ? 1.8 : -1.8)),
            new THREE.Vector3(f.tx * 0.72, sy + f.h * 0.76, baseZ + 2.6),
            new THREE.Vector3(f.ox * 0.42, sy + f.h, baseZ + 1.4),
          ],
          f.r1,
          f.r2,
          26
        )
      );
    });
    return geos;
  }, []);

  // Floating vertical monolith rock islands WITH dripping root tendrils underneath (Ref 15.14.14.png!)
  const islandGeo = useMemo(() => makeCraggyIsland(412, 2), []);
  const hangRootGeo = useMemo(() => new THREE.CylinderGeometry(0.08, 0.015, 1, 5), []);
  const islandData = useMemo(() => {
    const rng = createSeededRandom(7331);
    return Array.from({ length: 30 }, (_, i) => {
      const ang = (i / 30) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const dist = 28 + rng() * 88;
      const x = Math.sin(ang) * dist;
      const z = Math.cos(ang) * dist;
      // Leave clear runway directly into the White Cloud Exit Portal
      if (z > 48 && z < 84 && Math.abs(x) < 16) return null;
      const s = 2.6 + Math.pow(rng(), 1.3) * 8.4;
      return {
        pos: new THREE.Vector3(x, 16 + rng() * 32, z),
        scale: new THREE.Vector3(s * (0.62 + rng() * 0.4), s * (1.35 + rng() * 0.8), s * (0.62 + rng() * 0.4)),
        rot: new THREE.Euler((rng() - 0.5) * 0.2, rng() * Math.PI * 2, (rng() - 0.5) * 0.2),
        bob: 0.45 + rng() * 1.1,
        speed: 0.2 + rng() * 0.35,
        phase: rng() * Math.PI * 2,
      };
    }).filter((v): v is NonNullable<typeof v> => v !== null);
  }, []);

  const hangingRootData = useMemo(() => {
    const rng = createSeededRandom(9941);
    const list: { islandIdx: number; ox: number; oz: number; len: number }[] = [];
    islandData.forEach((isl, idx) => {
      const count = 3 + Math.floor(rng() * 3);
      for (let k = 0; k < count; k++) {
        list.push({
          islandIdx: idx,
          ox: (rng() - 0.5) * isl.scale.x * 0.7,
          oz: (rng() - 0.5) * isl.scale.z * 0.7,
          len: 5 + rng() * 11,
        });
      }
    });
    return list;
  }, [islandData]);

  // Scattered jagged desert badlands spires
  const rockSpireGeo = useMemo(() => makeCraggyIsland(902, 1), []);
  const rockSpireData = useMemo(() => {
    const rng = createSeededRandom(5150);
    const arr: { pos: THREE.Vector3; scale: THREE.Vector3; rot: THREE.Euler }[] = [];
    for (let i = 0; i < 85; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = 20 + Math.pow(rng(), 0.78) * 115;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      if (z > -16 && z < 84 && Math.abs(x) < 12.5) continue;
      const y = getWastelandHeight(x, z);
      const tall = rng() > 0.6;
      const w = tall ? 2.5 + rng() * 4.5 : 1.4 + rng() * 2.8;
      const h = tall ? 6 + rng() * 14 : 2.2 + rng() * 5.2;
      arr.push({
        pos: new THREE.Vector3(x, y + h * 0.22 - 1.2, z),
        scale: new THREE.Vector3(w, h, w * (0.7 + rng() * 0.5)),
        rot: new THREE.Euler((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.18),
      });
    }
    return arr;
  }, []);

  // Thin jagged needle stalagmites lining the crimson mist toward the White Cloud Exit (Ref 15.14.33 / 15.14.40!)
  const needleGeo = useMemo(() => makeCurvedSpike(9.5, 0.75, 0.4, 8.2), []);
  const needleData = useMemo(() => {
    const rng = createSeededRandom(4242);
    const list: { pos: [number, number, number]; scale: [number, number, number]; ry: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const z = 18 + rng() * 46;
      const x = side * (9.5 + rng() * 14);
      const y = getWastelandHeight(x, z);
      const s = 0.55 + rng() * 1.15;
      list.push({
        pos: [x, y - 0.3, z],
        scale: [s * 0.75, s * (0.7 + rng() * 0.9), s * 0.75],
        ry: rng() * Math.PI * 2,
      });
    }
    return list;
  }, []);

  // Symmetrical curved spikes framing Vecna clearing
  const spikeGeo = useMemo(() => makeCurvedSpike(7.5, 1.85, 0.8, 3.7), []);
  const spikeData = useMemo(() => {
    const pairs = [
      { x: 6.4, z: 5.5, h: 1.1, s: 1.15, tilt: 0.34 },
      { x: 9.8, z: 1.2, h: 1.38, s: 1.32, tilt: 0.28 },
      { x: 7.4, z: -4.2, h: 0.96, s: 1.04, tilt: 0.28 },
      { x: 11.6, z: -10.5, h: 1.22, s: 1.22, tilt: 0.32 },
      { x: 8.6, z: -16.8, h: 1.02, s: 1.08, tilt: 0.25 },
    ];
    const list: { pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }[] = [];
    pairs.forEach((p) => {
      const yl = getWastelandHeight(-p.x, p.z);
      const yr = getWastelandHeight(p.x, p.z);
      list.push({ pos: [p.x, yr - 0.5, p.z], rot: [0, -0.3, p.tilt], scale: [p.s, p.h, p.s * 0.9] });
      list.push({ pos: [-p.x, yl - 0.5, p.z], rot: [0, 0.3, -p.tilt], scale: [p.s, p.h * 0.94, p.s * 0.9] });
    });
    return list;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (rockSpireRef.current) {
      rockSpireData.forEach((r, i) => {
        dummy.position.copy(r.pos); dummy.rotation.copy(r.rot); dummy.scale.copy(r.scale); dummy.updateMatrix();
        rockSpireRef.current!.setMatrixAt(i, dummy.matrix);
      });
      rockSpireRef.current.instanceMatrix.needsUpdate = true;
    }
    if (spikesRef.current) {
      spikeData.forEach((s, i) => {
        dummy.position.set(...s.pos); dummy.rotation.set(...s.rot); dummy.scale.set(...s.scale); dummy.updateMatrix();
        spikesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      spikesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (needleRef.current) {
      needleData.forEach((n, i) => {
        dummy.position.set(...n.pos); dummy.rotation.set(0, n.ry, 0); dummy.scale.set(...n.scale); dummy.updateMatrix();
        needleRef.current!.setMatrixAt(i, dummy.matrix);
      });
      needleRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [rockSpireData, spikeData, needleData, dummy]);

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    if (mistMatRef.current) mistMatRef.current.uniforms.uTime.value += Math.min(rawDelta, 0.05);

    const amp = reducedEffects ? 0.3 : 1;
    if (islandsRef.current) {
      islandData.forEach((isl, i) => {
        const y = isl.pos.y + Math.sin(t * isl.speed + isl.phase) * isl.bob * amp;
        dummy.position.set(isl.pos.x, y, isl.pos.z);
        dummy.rotation.set(isl.rot.x, isl.rot.y + t * 0.025 * (i % 2 ? 1 : -1) * amp, isl.rot.z);
        dummy.scale.copy(isl.scale);
        dummy.updateMatrix();
        islandsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      islandsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (hangingRootsRef.current) {
      hangingRootData.forEach((hr, i) => {
        const isl = islandData[hr.islandIdx];
        const y = isl.pos.y + Math.sin(t * isl.speed + isl.phase) * isl.bob * amp;
        dummy.position.set(isl.pos.x + hr.ox, y - isl.scale.y * 0.88 - hr.len * 0.5, isl.pos.z + hr.oz);
        dummy.rotation.set(0, 0, Math.sin(t * 0.4 + i) * 0.05);
        dummy.scale.set(1, hr.len, 1);
        dummy.updateMatrix();
        hangingRootsRef.current!.setMatrixAt(i, dummy.matrix);
      });
      hangingRootsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      clawSpireGeos.forEach((g) => g.dispose());
      islandGeo.dispose();
      hangRootGeo.dispose();
      rockSpireGeo.dispose();
      spikeGeo.dispose();
      needleGeo.dispose();
    };
  }, [terrainGeo, clawSpireGeos, islandGeo, hangRootGeo, rockSpireGeo, spikeGeo, needleGeo]);

  return (
    <group name="abyss-open-wasteland">
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial map={textures.floorMap} bumpMap={textures.floorBump} bumpScale={0.55} roughness={0.92} metalness={0.08} vertexColors />
      </mesh>

      {clawSpireGeos.map((g, i) => (
        <mesh key={`claw-${i}`} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial map={textures.organicMap} bumpMap={textures.organicBump} bumpScale={0.6} color="#29170f" roughness={0.78} metalness={0.14} />
        </mesh>
      ))}

      <instancedMesh ref={islandsRef} args={[islandGeo, undefined, islandData.length]}>
        <meshStandardMaterial color="#2a1f24" bumpMap={textures.floorBump} bumpScale={0.55} roughness={0.86} metalness={0.14} />
      </instancedMesh>

      <instancedMesh ref={hangingRootsRef} args={[hangRootGeo, undefined, hangingRootData.length]}>
        <meshStandardMaterial color="#1f110d" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={rockSpireRef} args={[rockSpireGeo, undefined, rockSpireData.length]} receiveShadow>
        <meshStandardMaterial color="#3b2216" bumpMap={textures.floorBump} bumpScale={0.5} roughness={0.88} metalness={0.08} />
      </instancedMesh>

      <instancedMesh ref={spikesRef} args={[spikeGeo, undefined, spikeData.length]} castShadow receiveShadow>
        <meshStandardMaterial map={textures.organicMap} bumpMap={textures.organicBump} bumpScale={0.55} color="#522c1a" roughness={0.64} metalness={0.18} />
      </instancedMesh>

      <instancedMesh ref={needleRef} args={[needleGeo, undefined, needleData.length]} castShadow>
        <meshStandardMaterial color="#2b120e" roughness={0.72} metalness={0.15} />
      </instancedMesh>

      {/* Low billowing crimson ground mist leading straight toward the White Cloud Exit Portal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.4, 38]}>
        <planeGeometry args={[95, 110]} />
        <shaderMaterial ref={mistMatRef} vertexShader={MIST_VERT} fragmentShader={MIST_FRAG} uniforms={mistUniforms} transparent depthWrite={false} />
      </mesh>

      {/* Volumetric glowing WHITE CLOUD EXIT PORTAL (enter/touch clouds to escape!) */}
      <ExitCloudPortal reducedEffects={reducedEffects} />
    </group>
  );
}
