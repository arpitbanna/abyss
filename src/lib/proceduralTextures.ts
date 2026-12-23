import * as THREE from "three";
import { createSeededRandom, fbm2D } from "./noise";

export interface ProceduralTextureSet {
  rockMap: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  rockRoughness: THREE.CanvasTexture;
  pillarMap: THREE.CanvasTexture;
  pillarBump: THREE.CanvasTexture;
  pillarEmissive: THREE.CanvasTexture;
  organicBump: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function configureRepeat(tex: THREE.CanvasTexture, rx: number, ry: number, srgb = false) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates deterministic, seamless-feeling procedural PBR textures
 * via offscreen canvas so the Abyss has rich rocky/organic surface detail
 * with zero external download dependencies.
 */
export function createAbyssTextures(): ProceduralTextureSet {
  const size = 256;

  // --- Basalt ground rock maps ---
  const [rockAlbedoC, rockAlbedoCtx] = makeCanvas(size);
  const [rockBumpC, rockBumpCtx] = makeCanvas(size);
  const [rockRoughC, rockRoughCtx] = makeCanvas(size);

  const albedoImg = rockAlbedoCtx.createImageData(size, size);
  const bumpImg = rockBumpCtx.createImageData(size, size);
  const roughImg = rockRoughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Tile-friendly periodic warp
      const u = x / size;
      const v = y / size;
      const nx = Math.cos(u * Math.PI * 2) * 2.2 + 8;
      const nz = Math.sin(v * Math.PI * 2) * 2.2 + 8;
      const n1 = fbm2D(nx * 2.4 + u * 6, nz * 2.4 + v * 6, 4);
      const n2 = fbm2D(nx * 6.5 - v * 9, nz * 6.5 + u * 9, 3);
      const crack = Math.abs(fbm2D(u * 14 + 3.1, v * 14 - 2.4, 3) - 0.5);
      const isCrack = crack < 0.032 ? 1 - crack / 0.032 : 0;

      const idx = (y * size + x) * 4;
      const shade = 20 + n1 * 34 + n2 * 18 - isCrack * 16;

      albedoImg.data[idx] = Math.max(8, Math.min(255, shade * 1.18 + isCrack * 38));
      albedoImg.data[idx + 1] = Math.max(5, Math.min(255, shade * 0.72));
      albedoImg.data[idx + 2] = Math.max(7, Math.min(255, shade * 0.78));
      albedoImg.data[idx + 3] = 255;

      const bVal = Math.max(0, Math.min(255, (n1 * 0.65 + n2 * 0.35 - isCrack * 0.5) * 255));
      bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = bVal;
      bumpImg.data[idx + 3] = 255;

      const rVal = Math.max(95, Math.min(250, (0.68 + (1 - n2) * 0.28 + isCrack * 0.15) * 255));
      roughImg.data[idx] = roughImg.data[idx + 1] = roughImg.data[idx + 2] = rVal;
      roughImg.data[idx + 3] = 255;
    }
  }
  rockAlbedoCtx.putImageData(albedoImg, 0, 0);
  rockBumpCtx.putImageData(bumpImg, 0, 0);
  rockRoughCtx.putImageData(roughImg, 0, 0);

  // --- Ancient obsidian monolith pillar maps ---
  const [pAlbedoC, pAlbedoCtx] = makeCanvas(size);
  const [pBumpC, pBumpCtx] = makeCanvas(size);
  const [pEmissiveC, pEmissiveCtx] = makeCanvas(size);

  const pAImg = pAlbedoCtx.createImageData(size, size);
  const pBImg = pBumpCtx.createImageData(size, size);
  const pEImg = pEmissiveCtx.createImageData(size, size);
  const rng = createSeededRandom(1987);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const striation = fbm2D(u * 18 + 5, v * 5 + 2, 4);
      const grain = fbm2D(u * 32, v * 32, 3);
      const veinDist = Math.abs(fbm2D(u * 7 + 12.1, v * 10 - 4.7, 4) - 0.5);
      const vein = veinDist < 0.022 ? Math.pow(1 - veinDist / 0.022, 1.8) : 0;

      // Subtle ancient horizontal carving grooves
      const band = Math.abs(((v * 8) % 1) - 0.5);
      const groove = band < 0.03 ? (1 - band / 0.03) * 0.55 : 0;

      const idx = (y * size + x) * 4;
      const base = 18 + striation * 24 + grain * 10 + (rng() - 0.5) * 4 - groove * 12;

      pAImg.data[idx] = Math.max(8, Math.min(255, base * 1.1 + vein * 110));
      pAImg.data[idx + 1] = Math.max(6, Math.min(255, base * 0.92 + vein * 14));
      pAImg.data[idx + 2] = Math.max(10, Math.min(255, base * 1.05 + vein * 18));
      pAImg.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, (striation * 0.6 + grain * 0.4 - groove * 0.6 - vein * 0.4) * 255));
      pBImg.data[idx] = pBImg.data[idx + 1] = pBImg.data[idx + 2] = bv;
      pBImg.data[idx + 3] = 255;

      // Subtle glowing crimson fissures running through the monolith
      const glow = vein * 0.92 + (groove > 0.25 && v > 0.35 && v < 0.72 ? groove * 0.28 : 0);
      pEImg.data[idx] = Math.min(255, glow * 215);
      pEImg.data[idx + 1] = Math.min(255, glow * 22);
      pEImg.data[idx + 2] = Math.min(255, glow * 32);
      pEImg.data[idx + 3] = 255;
    }
  }
  pAlbedoCtx.putImageData(pAImg, 0, 0);
  pBumpCtx.putImageData(pBImg, 0, 0);
  pEmissiveCtx.putImageData(pEImg, 0, 0);

  // --- Organic bark / tendril bump map ---
  const [orgC, orgCtx] = makeCanvas(size);
  const orgImg = orgCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const ridges = fbm2D(u * 22 + Math.sin(v * Math.PI * 2) * 1.4, v * 6, 4);
      const val = Math.max(0, Math.min(255, ridges * 255));
      const idx = (y * size + x) * 4;
      orgImg.data[idx] = orgImg.data[idx + 1] = orgImg.data[idx + 2] = val;
      orgImg.data[idx + 3] = 255;
    }
  }
  orgCtx.putImageData(orgImg, 0, 0);

  const rockMap = configureRepeat(new THREE.CanvasTexture(rockAlbedoC), 16, 16, true);
  const rockBump = configureRepeat(new THREE.CanvasTexture(rockBumpC), 16, 16);
  const rockRoughness = configureRepeat(new THREE.CanvasTexture(rockRoughC), 16, 16);
  const pillarMap = configureRepeat(new THREE.CanvasTexture(pAlbedoC), 1, 1, true);
  const pillarBump = configureRepeat(new THREE.CanvasTexture(pBumpC), 1, 1);
  const pillarEmissive = configureRepeat(new THREE.CanvasTexture(pEmissiveC), 1, 1, true);
  const organicBump = configureRepeat(new THREE.CanvasTexture(orgC), 2, 6);

  return {
    rockMap,
    rockBump,
    rockRoughness,
    pillarMap,
    pillarBump,
    pillarEmissive,
    organicBump,
    dispose: () => {
      rockMap.dispose();
      rockBump.dispose();
      rockRoughness.dispose();
      pillarMap.dispose();
      pillarBump.dispose();
      pillarEmissive.dispose();
      organicBump.dispose();
    },
  };
}
