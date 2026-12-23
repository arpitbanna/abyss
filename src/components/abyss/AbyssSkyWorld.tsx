"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom } from "@/lib/noise";

interface AbyssSkyWorldProps {
  lightningRef: React.MutableRefObject<number>;
  reducedEffects: boolean;
}

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Dual-horizon storm sky shader directly uniting the reference images:
 * - Behind Vecna (-Z): Blazing golden-amber & burnt-orange sunset storm clouds (14.20.53.png)
 * - Behind Max (+Z): Storm-blue/indigo cloud chasm torn open by a fiery red-orange Escape Rift (14.20.42.png)
 */
const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightning;
  varying vec3 vDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float y = clamp(dir.y, -0.2, 1.0);

    // Direction blend: vecnaSide (-Z) vs escapeSide (+Z)
    float vecnaSide = smoothstep(-0.3, 0.85, -dir.z);
    float escapeSide = smoothstep(-0.1, 0.9, dir.z);

    // --- Vecna golden-amber storm horizon (Reference 14.20.53.png) ---
    vec3 vZenith = vec3(0.035, 0.015, 0.008);
    vec3 vMid = vec3(0.24, 0.095, 0.025);
    vec3 vHorizon = vec3(0.95, 0.52, 0.14);
    vec3 vCol = mix(vHorizon, vMid, smoothstep(0.0, 0.28, y));
    vCol = mix(vCol, vZenith, smoothstep(0.24, 0.82, y));

    // --- Escape Rift indigo-crimson storm sky (Reference 14.20.42.png) ---
    vec3 eZenith = vec3(0.028, 0.035, 0.088);
    vec3 eMid = vec3(0.065, 0.095, 0.22);
    vec3 eHorizon = vec3(0.28, 0.12, 0.18);
    vec3 eCol = mix(eHorizon, eMid, smoothstep(0.0, 0.35, y));
    eCol = mix(eCol, eZenith, smoothstep(0.32, 0.88, y));

    vec3 col = mix(mix(vec3(0.09, 0.035, 0.022), vCol, vecnaSide), eCol, escapeSide * 0.88);

    // Volumetric multi-layer swirling storm clouds
    vec2 cuv = dir.xz / (max(0.02, y) + 0.24);
    float c1 = fbm(cuv * 1.45 + vec2(uTime * 0.018, uTime * 0.008));
    float c2 = fbm(cuv * 3.1 - vec2(uTime * 0.014, -uTime * 0.012) + c1 * 0.65);
    float density = smoothstep(0.34, 0.78, c1 * 0.6 + c2 * 0.5);
    float rim = smoothstep(0.36, 0.64, c2) * (1.0 - smoothstep(0.64, 0.9, c1));

    vec3 vCloudDark = vec3(0.04, 0.018, 0.008);
    vec3 vCloudLit = vec3(0.98, 0.56, 0.18);
    vec3 eCloudDark = vec3(0.035, 0.055, 0.14);
    vec3 eCloudLit = vec3(0.92, 0.26, 0.16);

    vec3 cDark = mix(vCloudDark, eCloudDark, escapeSide);
    vec3 cLit = mix(vCloudLit, eCloudLit, escapeSide);
    vec3 cloudCol = mix(cDark, cLit, rim * (0.48 + (1.0 - smoothstep(0.0, 0.55, y)) * 0.55));

    // Distant Escape Rift glowing tear straight ahead along +Z (guides Max!)
    float riftAlign = max(0.0, dot(normalize(vec2(dir.x, dir.z)), vec2(0.0, 1.0)));
    float riftGlow = pow(riftAlign, 10.0) * exp(-abs(y - 0.18) * 6.0);
    col += vec3(1.0, 0.34, 0.16) * riftGlow * (1.45 + uLightning * 0.95);
    col += vec3(1.0, 0.85, 0.58) * pow(riftAlign, 28.0) * exp(-abs(y - 0.16) * 14.0) * 1.1;

    // Dramatic amber sunset break glow behind Vecna (-Z)
    float vecnaBreak = pow(max(0.0, dot(normalize(vec2(dir.x, dir.z)), vec2(0.0, -1.0))), 3.5);
    col += vec3(1.0, 0.54, 0.15) * vecnaBreak * exp(-abs(y - 0.09) * 8.0) * 0.72;

    // Lightning sky flash
    cloudCol += vec3(1.0, 0.42, 0.22) * uLightning * (0.22 + rim * 0.85);
    col = mix(col, cloudCol, density * smoothstep(-0.04, 0.16, y) * 0.78);
    col += vec3(0.9, 0.28, 0.14) * uLightning * 0.16;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeBolt(seed: number, angle: number, radius: number) {
  const rng = createSeededRandom(seed);
  const verts: number[] = [];
  const sx = Math.sin(angle) * radius;
  const sz = Math.cos(angle) * radius;
  const tx = Math.cos(angle);
  const tz = -Math.sin(angle);
  let cur = new THREE.Vector3(sx, 78, sz);

  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const next = new THREE.Vector3(
      sx + tx * (rng() - 0.5) * 16,
      78 - t * 68,
      sz + tz * (rng() - 0.5) * 16
    );
    verts.push(cur.x, cur.y, cur.z, next.x, next.y, next.z);
    if (i > 3 && i < 13 && rng() > 0.52) {
      let bc = cur.clone();
      const s = rng() > 0.5 ? 1 : -1;
      for (let b = 0; b < 4; b++) {
        const bn = bc.clone().add(new THREE.Vector3(tx * s * (3 + rng() * 5), -(4 + rng() * 4), tz * s * 3));
        verts.push(bc.x, bc.y, bc.z, bn.x, bn.y, bn.z);
        bc = bn;
      }
    }
    cur = next;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return g;
}

export function AbyssSkyWorld({ lightningRef, reducedEffects }: AbyssSkyWorldProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const timerRef = useRef(2.8);
  const flashRef = useRef(0);
  const activeIdxRef = useRef(0);
  const boltRefs = useRef<(THREE.LineSegments | null)[]>([]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uLightning: { value: 0 } }), []);
  const bolts = useMemo(
    () => [
      // Escape Rift lightning bolts (+Z)
      makeBolt(111, 0.04, 155),
      makeBolt(222, -0.18, 160),
      // Vecna horizon lightning bolts (-Z)
      makeBolt(333, Math.PI + 0.35, 162),
      makeBolt(444, Math.PI - 0.42, 158),
    ],
    []
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt * (reducedEffects ? 0.35 : 1);
    }

    timerRef.current -= dt;
    let level = 0;
    if (timerRef.current <= 0) {
      flashRef.current += dt;
      const t = flashRef.current;
      if (t < 0.07) level = 1.0;
      else if (t < 0.14) level = 0.2;
      else if (t < 0.28) level = 0.85 * (1 - (t - 0.14) / 0.14);
      else if (t < 0.56) level = 0.22 * (1 - (t - 0.28) / 0.28);
      else {
        flashRef.current = 0;
        timerRef.current = (reducedEffects ? 8.5 : 3.8) + Math.random() * 4.5;
        activeIdxRef.current = (activeIdxRef.current + 1) % bolts.length;
      }
    }

    lightningRef.current = reducedEffects ? level * 0.4 : level;
    if (matRef.current) matRef.current.uniforms.uLightning.value = lightningRef.current;

    boltRefs.current.forEach((seg, idx) => {
      if (!seg) return;
      seg.visible = idx === activeIdxRef.current && lightningRef.current > 0.1;
      (seg.material as THREE.LineBasicMaterial).opacity = Math.min(1, lightningRef.current * 1.15);
    });
  });

  return (
    <group name="abyss-sky-world">
      <mesh>
        <sphereGeometry args={[240, 48, 32]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {bolts.map((geo, idx) => (
        <lineSegments
          key={idx}
          ref={(el) => {
            boltRefs.current[idx] = el;
          }}
          geometry={geo}
          visible={false}
        >
          <lineBasicMaterial
            color="#ffba6b"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      ))}
    </group>
  );
}
