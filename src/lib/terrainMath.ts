import { clamp, fbm2D, ridgedNoise2D } from "./noise";

/**
 * Coordinates for the experimental gateway pillar (test-pillar.glb).
 * Placed slightly off-center along the vista axis to act as a dramatic
 * landmark amidst the alien valley.
 */
export const PILLAR_WORLD_POS = {
  x: 0,
  z: -16,
} as const;

export const TERRAIN_SIZE = 280;
export const TERRAIN_SEGMENTS = 160;

/**
 * Shared deterministic terrain height function.
 * All terrain vertices, boulders, organic roots, trees, and test-pillar.glb
 * sample this exact function so objects sit naturally in the ground.
 */
export function getTerrainHeight(x: number, z: number): number {
  const distFromCenter = Math.hypot(x, z + 6);
  const distFromPillar = Math.hypot(
    x - PILLAR_WORLD_POS.x,
    z - PILLAR_WORLD_POS.z
  );

  // Broad rolling basin
  const macro = (fbm2D(x * 0.016 + 11.4, z * 0.016 - 7.1, 4) - 0.5) * 14.5;

  // Jagged alien ridges
  const ridges = (ridgedNoise2D(x * 0.028 - 4.2, z * 0.028 + 3.8, 4) - 0.45) * 7.5;

  // Fine rocky ground roughness
  const detail = (fbm2D(x * 0.11 + 2.1, z * 0.11 + 5.7, 3) - 0.5) * 1.45;

  // Sharp subterranean fissures / cracks
  const fissureField = Math.abs(
    fbm2D(x * 0.048 + 31.7, z * 0.048 - 19.3, 3) - 0.5
  );
  const crackDepth = fissureField < 0.032 ? -(1 - fissureField / 0.032) * 2.2 : 0;

  // Canyon walls rising gently around the outer basin so the dramatic crimson storm sky stays wide open
  const bowlFactor = clamp((distFromCenter - 40) / 86, 0, 1);
  const outerWalls = bowlFactor * bowlFactor * (6 + ridgedNoise2D(x * 0.02, z * 0.02, 3) * 11);

  // Slight natural corridor leading from camera (+z) toward the pillar (-z)
  const pathDist = Math.abs(x + Math.sin(z * 0.08) * 3.0);
  const corridor =
    z > -28 && z < 32
      ? Math.max(0, 1 - pathDist / 12) * -1.4
      : 0;

  let h = macro * 0.72 + ridges * (0.38 + bowlFactor * 0.55) + detail + crackDepth + outerWalls + corridor;

  // Gentle stepped volcanic dais beneath the experimental gateway pillar
  if (distFromPillar < 11) {
    const t = clamp(1 - distFromPillar / 11, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    const targetDais = 0.6 + (distFromPillar < 3.6 ? 0.55 : 0);
    h = h * (1 - smooth) + targetDais * smooth;
  }

  return h;
}

/**
 * Computes terrain fissure intensity (0..1) at (x, z) for vertex coloring
 * and subtle crimson subterranean glow cracks.
 */
export function getFissureIntensity(x: number, z: number): number {
  const f = Math.abs(fbm2D(x * 0.048 + 31.7, z * 0.048 - 19.3, 3) - 0.5);
  return f < 0.042 ? clamp(1 - f / 0.042, 0, 1) : 0;
}
