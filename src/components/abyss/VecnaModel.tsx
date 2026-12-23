"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useAbyssStore } from "@/store/abyssStore";
import type { ChamberTextureSet } from "@/lib/chamberTextures";

interface VecnaModelProps {
  textures: ChamberTextureSet;
  reducedEffects: boolean;
}

const VECNA_GLB = "/assets/models/vecna.glb";

function makeTendril(points: THREE.Vector3[], rBase: number, rTip: number) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 24, 1, 7, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const c = curve.getPointAt(t);
    const r = THREE.MathUtils.lerp(rBase, rTip, t * 0.72);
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

/**
 * Loads the REAL user-provided Vecna.glb (optimized to ~9.44 MB at public/assets/models/vecna.glb
 * preserving all 82,709 vertices, 7 PBR materials, and K42_Idle animation).
 * Explicitly marks `isWorldReady = true` ONLY after Vecna has loaded, normalized,
 * mounted, and started animating so the loading screen never lifts early!
 */
export function VecnaModel({ textures, reducedEffects }: VecnaModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const setWorldReady = useAbyssStore((s) => s.setWorldReady);

  const { scene, animations } = useGLTF(VECNA_GLB);
  const { actions } = useAnimations(animations, groupRef);

  const { normalizedScale, offsetX, offsetY, offsetZ } = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 8.2;
    const scale =
      size.y > 0.001 && Number.isFinite(size.y) ? targetHeight / size.y : 0.04;

    return {
      normalizedScale: scale,
      offsetX: -center.x * scale,
      offsetY: -box.min.y * scale,
      offsetZ: -center.z * scale,
    };
  }, [scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });
  }, [scene]);

  // Play Vecna's real K42_Idle animation & signal world readiness after first ready tick
  useEffect(() => {
    const action = actions["Vecna|K42_Idle"] || Object.values(actions)[0];
    if (action) {
      action.reset().fadeIn(0.3).play();
      action.timeScale = 0.65;
    }

    const readyTimer = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setWorldReady(true);
      });
    });

    return () => {
      cancelAnimationFrame(readyTimer);
      action?.stop();
    };
  }, [actions, setWorldReady]);

  // Sweeping tendrils rooted snugly RIGHT BEHIND Vecna's spine (no floating gap above shoulders!)
  const tendrils = useMemo(() => {
    const list: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const tier = Math.floor(i / 2); // 0..6
      const spreadX = side * (2.1 + tier * 1.05);
      list.push(
        makeTendril(
          [
            // Anchor tightly behind upper back / shoulder blades inside silhouette
            new THREE.Vector3(side * (0.06 + tier * 0.04), 5.1 - tier * 0.28, -0.35),
            new THREE.Vector3(side * (1.2 + tier * 0.45), 5.5 + tier * 0.16, -1.1 - (tier % 2) * 0.45),
            new THREE.Vector3(spreadX * 1.05, 8.8 + tier * 0.85, -2.5),
            new THREE.Vector3(spreadX * 1.2, 16.8 + (tier % 3) * 2.4, -4.6),
          ],
          0.22,
          0.09
        )
      );
    }

    // Long slack hanging tethers dropping from upper spire down beside Vecna
    list.push(
      makeTendril(
        [
          new THREE.Vector3(-8.5, 19.5, -4.5),
          new THREE.Vector3(-11.5, 6.2, -1.5),
          new THREE.Vector3(-14.2, -0.4, 2.5),
        ],
        0.16,
        0.09
      )
    );
    list.push(
      makeTendril(
        [
          new THREE.Vector3(8.5, 19.5, -4.5),
          new THREE.Vector3(11.5, 6.2, -1.5),
          new THREE.Vector3(14.2, -0.4, 2.5),
        ],
        0.16,
        0.09
      )
    );

    return list;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const amp = reducedEffects ? 0.25 : 1;
    if (groupRef.current) {
      groupRef.current.position.y = 3.6 + Math.sin(t * 0.6) * 0.26 * amp;
    }
    if (haloRef.current) {
      const s = 24 + Math.sin(t * 0.85) * 1.6 * amp;
      haloRef.current.scale.set(s, s * 1.1, 1);
    }
  });

  useEffect(() => {
    return () => {
      tendrils.forEach((g) => g.dispose());
    };
  }, [tendrils]);

  return (
    <group name="vecna-centerpiece" position={[0, 0, -8]}>
      {/* Blazing golden-amber volumetric backlight isolating Vecna's real silhouette */}
      <sprite ref={haloRef} position={[0, 8.4, -4.8]} scale={[24, 26, 1]}>
        <spriteMaterial
          map={textures.haloTexture}
          color="#ff9b42"
          transparent
          opacity={0.62}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Suspended REAL Vecna.glb */}
      <group ref={groupRef} position={[0, 3.6, 0]}>
        <primitive
          object={scene}
          scale={normalizedScale}
          position={[offsetX, offsetY, offsetZ]}
          rotation={[0, 0, 0]}
        />

        {/* Sweeping tendrils bursting organically out from behind Vecna's spine */}
        {tendrils.map((g, i) => (
          <mesh key={`vt-${i}`} geometry={g} castShadow>
            <meshStandardMaterial
              map={textures.organicMap}
              bumpMap={textures.organicBump}
              bumpScale={0.42}
              color="#211009"
              roughness={0.42}
              metalness={0.34}
            />
          </mesh>
        ))}
      </group>

      {/* Warm rim lighting illuminating Vecna's real sculpted PBR textures */}
      <pointLight
        position={[0, 10.8, 4.6]}
        intensity={42}
        distance={26}
        decay={1.6}
        color="#ffbd78"
      />
      <pointLight
        position={[-4.5, 8.8, -2.5]}
        intensity={58}
        distance={26}
        decay={1.6}
        color="#ff7a28"
      />
      <pointLight
        position={[4.5, 8.8, -2.5]}
        intensity={52}
        distance={26}
        decay={1.6}
        color="#ff9a42"
      />
    </group>
  );
}

useGLTF.preload(VECNA_GLB);
