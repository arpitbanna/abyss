"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSeededRandom } from "@/lib/noise";
import { EXIT_CLOUD_POS } from "@/store/abyssStore";

interface ExitCloudPortalProps {
  reducedEffects: boolean;
}

const PORTAL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Swirling luminous WHITE / SKY-BLUE cloud exit portal framed by billowing
 * fiery crimson-red storm clouds (directly matching Pasted 15.14.26 / 15.14.33 / 15.14.40).
 * Touching or flying inside this cloud bank exits THE ABYSS!
 */
const PORTAL_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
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
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Organic billowing distortion around circular cloud edge
    float swirl = fbm(vec2(cos(ang) * 1.4 + uTime * 0.14, sin(ang) * 1.4 - uTime * 0.11));
    float detail = fbm(p * 2.8 - vec2(0.0, uTime * 0.22));
    float dist = r + (swirl - 0.5) * 0.28 + (detail - 0.5) * 0.16;

    // Bright serene daylight white / pale ice-blue core (the real world outside!)
    float coreMask = 1.0 - smoothstep(0.32, 0.62, dist);
    // Warm glowing crimson-orange storm rim churning around the white cloud opening
    float rimMask = smoothstep(0.28, 0.58, dist) * (1.0 - smoothstep(0.62, 0.98, dist));
    float outerSmoke = (1.0 - smoothstep(0.62, 1.0, dist));

    vec3 daylightWhite = vec3(0.98, 0.99, 1.0);
    vec3 skyMist = vec3(0.76, 0.88, 0.98);
    vec3 fieryRim = vec3(0.98, 0.34, 0.14);
    vec3 deepCrimson = vec3(0.45, 0.06, 0.04);

    vec3 coreCol = mix(skyMist, daylightWhite, clamp(detail * 1.2 + (1.0 - r * 1.4), 0.0, 1.0));
    vec3 rimCol = mix(deepCrimson, fieryRim, smoothstep(0.35, 0.8, detail + swirl * 0.45));

    vec3 col = mix(rimCol, coreCol, coreMask);
    float alpha = clamp(coreMask * 0.96 + rimMask * 0.88 + outerSmoke * 0.26, 0.0, 1.0);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

function createCloudPuffTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
  grad.addColorStop(0.38, "rgba(236, 245, 255, 0.55)");
  grad.addColorStop(0.7, "rgba(210, 224, 245, 0.18)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export function ExitCloudPortal({ reducedEffects }: ExitCloudPortalProps) {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const puffRefs = useRef<(THREE.Sprite | null)[]>([]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const puffTex = useMemo(() => createCloudPuffTexture(), []);

  // Volumetric 3D white cloud puffs clustered right inside & ringing the exit gateway
  const cloudPuffs = useMemo(() => {
    const rng = createSeededRandom(2028);
    const count = reducedEffects ? 12 : 24;
    return Array.from({ length: count }, (_, i) => {
      const ang = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const isInner = i < count * 0.42;
      const rad = isInner ? rng() * 5.2 : 6.2 + rng() * 4.5;
      return {
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad * 0.92,
        z: (rng() - 0.5) * 6.5,
        scale: isInner ? 11 + rng() * 5.5 : 8.5 + rng() * 5.5,
        speed: 0.4 + rng() * 0.55,
        phase: rng() * Math.PI * 2,
        tint: isInner ? "#f4f9ff" : i % 2 === 0 ? "#ffd9c2" : "#e8f2ff",
        baseOpacity: isInner ? 0.52 : 0.42,
      };
    });
  }, [reducedEffects]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value += dt * (reducedEffects ? 0.4 : 1);
    }
    puffRefs.current.forEach((sp, i) => {
      if (!sp) return;
      const p = cloudPuffs[i];
      sp.position.x = p.x + Math.sin(t * p.speed * 0.45 + p.phase) * 0.9;
      sp.position.y = p.y + Math.cos(t * p.speed * 0.35 + p.phase) * 0.7;
    });
  });

  useEffect(() => {
    return () => {
      puffTex.dispose();
    };
  }, [puffTex]);

  return (
    <group
      name="white-cloud-exit-portal"
      position={[EXIT_CLOUD_POS.x, EXIT_CLOUD_POS.y, EXIT_CLOUD_POS.z]}
    >
      {/* Swirling daylight white cloud portal core framed by crimson storm mist */}
      <mesh>
        <planeGeometry args={[28, 26]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={PORTAL_VERT}
          fragmentShader={PORTAL_FRAG}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Secondary cross-billboard depth plane for rich 3D feel as user moves left/right/up/down */}
      <mesh position={[0, 0, 1.8]} scale={[0.88, 0.88, 1]}>
        <planeGeometry args={[22, 22]} />
        <shaderMaterial
          vertexShader={PORTAL_VERT}
          fragmentShader={PORTAL_FRAG}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Layered 3D billowing white cloud puffs the user physically enters/touches */}
      {cloudPuffs.map((p, i) => (
        <sprite
          key={i}
          ref={(el) => {
            puffRefs.current[i] = el;
          }}
          position={[p.x, p.y, p.z]}
          scale={[p.scale, p.scale * 0.86, 1]}
        >
          <spriteMaterial
            map={puffTex}
            color={p.tint}
            transparent
            opacity={p.baseOpacity}
            depthWrite={false}
          />
        </sprite>
      ))}

      {/* Luminous daylight glow bathing the ground mist leading into the clouds */}
      <pointLight
        position={[0, 1.5, -5.5]}
        intensity={85}
        distance={48}
        decay={1.4}
        color="#d9ebff"
      />
      <pointLight
        position={[0, -2, -10]}
        intensity={45}
        distance={40}
        decay={1.5}
        color="#ff6a38"
      />
    </group>
  );
}
