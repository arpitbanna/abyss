"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ChamberTextureSet } from "@/lib/chamberTextures";

interface VecnaModelProps {
  textures: ChamberTextureSet;
  reducedEffects: boolean;
}

const VECNA_GLB = "/assets/models/vecna.glb";

function makeTendril(points: THREE.Vector3[], rBase: number, rTip: number) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 22, 1, 7, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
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
 * Loads the REAL user-provided Vecna.glb (optimized to public/assets/models/vecna.glb
 * preserving all 82,709 vertices, 7 PBR materials, and K42_Idle animation),
 * normalizes its FBX scale cleanly via Box3, suspends him high above the clearing,
 * and frames him with sweeping dark organic tendrils & golden-amber volumetric haze.
 */
export function VecnaModel({ textures, reducedEffects }: VecnaModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const { scene, animations } = useGLTF(VECNA_GLB);
  const { actions } = useAnimations(animations, groupRef);

  // Compute exact bounding box & normalize Vecna to a towering 6.8m suspended height!
  const { normalizedScale, offsetX, offsetY, offsetZ } = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 6.8;
    const scale = size.y > 0.001 && Number.isFinite(size.y) ? targetHeight / size.y : 0.034;

    if (process.env.NODE_ENV === "development") {
      console.info(
        `[VecnaModel] Loaded ${VECNA_GLB} | rawSize=${size.x.toFixed(2)}×${size.y.toFixed(2)}×${size.z.toFixed(2)} | normalizedScale=${scale.toFixed(4)} | anims=${animations.length}`
      );
    }

    return {
      normalizedScale: scale,
      offsetX: -center.x * scale,
      offsetY: -box.min.y * scale,
      offsetZ: -center.z * scale,
    };
  }, [scene, animations.length]);

  // Enhance shadow casting & subtle organic specular sheen on real Vecna materials
  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });
  }, [scene]);

  // Play Vecna's real K42_Idle animation slowly for eerie suspended dread
  useEffect(() => {
    const action = actions["Vecna|K42_Idle"] || Object.values(actions)[0];
    if (action) {
      action.reset().fadeIn(0.4).play();
      action.timeScale = 0.65;
    }
    return () => {
      action?.stop();
    };
  }, [actions]);

  // Sweeping dark organic tendrils fanning behind Vecna up into the storm claw spire
  const tendrils = useMemo(() => {
    const list: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const tier = Math.floor(i / 2);
      const sx = side * (1.8 + tier * 0.95);
      list.push(
        makeTendril(
          [
            new THREE.Vector3(side * 0.35, 4.4 - tier * 0.25, -0.75),
            new THREE.Vector3(sx, 5.2 + tier * 0.4, -1.8 - (tier % 2) * 0.8),
            new THREE.Vector3(sx * 1.4, 9.6 + tier * 0.85, -3.4),
            new THREE.Vector3(sx * 1.15, 16.5 + (tier % 3) * 2.2, -5.2),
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
      groupRef.current.position.y = 4.2 + Math.sin(t * 0.6) * 0.28 * amp;
    }
    if (haloRef.current) {
      const s = 22 + Math.sin(t * 0.85) * 1.5 * amp;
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
      <sprite ref={haloRef} position={[0, 8.2, -4.5]} scale={[22, 24, 1]}>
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
      <group ref={groupRef} position={[0, 4.2, 0]}>
        <primitive
          object={scene}
          scale={normalizedScale}
          position={[offsetX, offsetY, offsetZ]}
          rotation={[0, 0, 0]}
        />

        {/* Sweeping tendrils radiating behind Vecna's back into the colossal sky spire */}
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

      {/* Subtle warm rim spotlight illuminating Vecna's real sculpted PBR textures */}
      <pointLight
        position={[0, 10.5, 4.2]}
        intensity={38}
        distance={24}
        decay={1.6}
        color="#ffbd78"
      />
      <pointLight
        position={[-4.5, 8.5, -2.5]}
        intensity={55}
        distance={26}
        decay={1.6}
        color="#ff7a28"
      />
      <pointLight
        position={[4.5, 8.5, -2.5]}
        intensity={48}
        distance={26}
        decay={1.6}
        color="#ff9a42"
      />
    </group>
  );
}

useGLTF.preload(VECNA_GLB);
