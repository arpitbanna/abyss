import * as THREE from "three";
import { createSeededRandom, fbm2D } from "./noise";
import type { ClubGatewayData } from "@/data/clubs-config";

export interface ChamberTextureSet {
  organicMap: THREE.CanvasTexture;
  organicBump: THREE.CanvasTexture;
  organicRoughness: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  pillarMap: THREE.CanvasTexture;
  pillarBump: THREE.CanvasTexture;
  pillarEmissive: THREE.CanvasTexture;
  haloTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return [c, c.getContext("2d")!];
}

function configureTex(tex: THREE.CanvasTexture, rx: number, ry: number, srgb = false) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates warm burnt-orange, dark bronze, deep brown & obsidian organic PBR
 * textures inspired by the Central Entity Chamber visual direction.
 */
export function createChamberTextures(): ChamberTextureSet {
  const size = 256;

  // --- Organic ribbed flesh/bark/bronze wall texture ---
  const [orgA, orgACtx] = makeCanvas(size);
  const [orgB, orgBCtx] = makeCanvas(size);
  const [orgR, orgRCtx] = makeCanvas(size);
  const oaImg = orgACtx.createImageData(size, size);
  const obImg = orgBCtx.createImageData(size, size);
  const orImg = orgRCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const warp = fbm2D(u * 6 + 3.2, v * 6 - 1.7, 3) * 0.16;
      const striations = Math.sin((u + warp) * Math.PI * 18) * 0.5 + 0.5;
      const n1 = fbm2D(u * 10 + 1.4, v * 14 + 4.1, 4);
      const n2 = fbm2D(u * 22 - 3.3, v * 22 + 2.2, 3);
      const ridge = striations * 0.45 + n1 * 0.4 + n2 * 0.15;

      const idx = (y * size + x) * 4;
      // Rich dark umber/bronze with subtle warm burnt-sienna highlights
      oaImg.data[idx] = Math.min(255, 34 + ridge * 68);
      oaImg.data[idx + 1] = Math.min(255, 19 + ridge * 36);
      oaImg.data[idx + 2] = Math.min(255, 12 + ridge * 21);
      oaImg.data[idx + 3] = 255;

      const bv = Math.min(255, Math.max(0, ridge * 255));
      obImg.data[idx] = obImg.data[idx + 1] = obImg.data[idx + 2] = bv;
      obImg.data[idx + 3] = 255;

      // Wet glistening ridges (lower roughness on raised sinew)
      const rv = Math.min(240, Math.max(70, (0.85 - ridge * 0.48) * 255));
      orImg.data[idx] = orImg.data[idx + 1] = orImg.data[idx + 2] = rv;
      orImg.data[idx + 3] = 255;
    }
  }
  orgACtx.putImageData(oaImg, 0, 0);
  orgBCtx.putImageData(obImg, 0, 0);
  orgRCtx.putImageData(orImg, 0, 0);

  // --- Dusty warm bronze-ash chamber floor ---
  const [flA, flACtx] = makeCanvas(size);
  const [flB, flBCtx] = makeCanvas(size);
  const faImg = flACtx.createImageData(size, size);
  const fbImg = flBCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const n1 = fbm2D(u * 9 + 7.2, v * 9 + 2.8, 4);
      const n2 = fbm2D(u * 20, v * 20, 3);
      const crack = Math.abs(fbm2D(u * 12 + 5.1, v * 12 - 3.4, 3) - 0.5);
      const cMask = crack < 0.03 ? 1 - crack / 0.03 : 0;

      const idx = (y * size + x) * 4;
      const base = 42 + n1 * 54 + n2 * 22 - cMask * 24;
      faImg.data[idx] = Math.max(10, Math.min(255, base * 1.24 + cMask * 48));
      faImg.data[idx + 1] = Math.max(6, Math.min(255, base * 0.78 + cMask * 16));
      faImg.data[idx + 2] = Math.max(4, Math.min(255, base * 0.46));
      faImg.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, (n1 * 0.6 + n2 * 0.4 - cMask * 0.55) * 255));
      fbImg.data[idx] = fbImg.data[idx + 1] = fbImg.data[idx + 2] = bv;
      fbImg.data[idx + 3] = 255;
    }
  }
  flACtx.putImageData(faImg, 0, 0);
  flBCtx.putImageData(fbImg, 0, 0);

  // --- Dark bronze-obsidian club gateway pillar textures ---
  const [pA, pACtx] = makeCanvas(size);
  const [pB, pBCtx] = makeCanvas(size);
  const [pE, pECtx] = makeCanvas(size);
  const paImg = pACtx.createImageData(size, size);
  const pbImg = pBCtx.createImageData(size, size);
  const peImg = pECtx.createImageData(size, size);
  const rng = createSeededRandom(4409);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const fluting = fbm2D(u * 18 + 3, v * 5 + 1, 4);
      const grain = fbm2D(u * 30, v * 30, 3);
      const veinDist = Math.abs(fbm2D(u * 6.5 + 9.2, v * 9.5 - 3.1, 4) - 0.5);
      const vein = veinDist < 0.025 ? Math.pow(1 - veinDist / 0.025, 1.7) : 0;

      // Subtle architectural rune/band grooves
      const band = Math.abs(((v * 6) % 1) - 0.5);
      const groove = band < 0.025 ? (1 - band / 0.025) * 0.55 : 0;

      const idx = (y * size + x) * 4;
      const base = 24 + fluting * 34 + grain * 14 + (rng() - 0.5) * 4 - groove * 10;

      paImg.data[idx] = Math.min(255, Math.max(8, base * 1.18 + vein * 130));
      paImg.data[idx + 1] = Math.min(255, Math.max(6, base * 0.8 + vein * 65));
      paImg.data[idx + 2] = Math.min(255, Math.max(5, base * 0.56 + vein * 14));
      paImg.data[idx + 3] = 255;

      const bv = Math.min(255, Math.max(0, (fluting * 0.65 + grain * 0.35 - groove * 0.55 - vein * 0.4) * 255));
      pbImg.data[idx] = pbImg.data[idx + 1] = pbImg.data[idx + 2] = bv;
      pbImg.data[idx + 3] = 255;

      const glow = vein * 0.9 + groove * 0.25;
      peImg.data[idx] = Math.min(255, glow * 255);
      peImg.data[idx + 1] = Math.min(255, glow * 132);
      peImg.data[idx + 2] = Math.min(255, glow * 28);
      peImg.data[idx + 3] = 255;
    }
  }
  pACtx.putImageData(paImg, 0, 0);
  pBCtx.putImageData(pbImg, 0, 0);
  pECtx.putImageData(peImg, 0, 0);

  // --- Soft radial volumetric amber halo sprite ---
  const [hC, hCtx] = makeCanvas(256);
  const grad = hCtx.createRadialGradient(128, 128, 6, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 186, 98, 0.95)");
  grad.addColorStop(0.28, "rgba(235, 118, 36, 0.55)");
  grad.addColorStop(0.62, "rgba(130, 42, 12, 0.18)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  hCtx.fillStyle = grad;
  hCtx.fillRect(0, 0, 256, 256);
  const haloTexture = new THREE.CanvasTexture(hC);
  haloTexture.colorSpace = THREE.SRGBColorSpace;
  haloTexture.needsUpdate = true;

  const organicMap = configureTex(new THREE.CanvasTexture(orgA), 3, 6, true);
  const organicBump = configureTex(new THREE.CanvasTexture(orgB), 3, 6);
  const organicRoughness = configureTex(new THREE.CanvasTexture(orgR), 3, 6);
  const floorMap = configureTex(new THREE.CanvasTexture(flA), 8, 8, true);
  const floorBump = configureTex(new THREE.CanvasTexture(flB), 8, 8);
  const pillarMap = configureTex(new THREE.CanvasTexture(pA), 1, 1, true);
  const pillarBump = configureTex(new THREE.CanvasTexture(pB), 1, 1);
  const pillarEmissive = configureTex(new THREE.CanvasTexture(pE), 1, 1, true);

  return {
    organicMap,
    organicBump,
    organicRoughness,
    floorMap,
    floorBump,
    pillarMap,
    pillarBump,
    pillarEmissive,
    haloTexture,
    dispose: () => {
      organicMap.dispose();
      organicBump.dispose();
      organicRoughness.dispose();
      floorMap.dispose();
      floorBump.dispose();
      pillarMap.dispose();
      pillarBump.dispose();
      pillarEmissive.dispose();
      haloTexture.dispose();
    },
  };
}

/**
 * Generates a high-contrast dark bronze & glowing amber sigil plaque texture
 * for each of the 12 placeholder club gateway pillars.
 */
export function createClubPlaqueTexture(club: ClubGatewayData): THREE.CanvasTexture {
  const w = 256;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Dark carved slate background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#190c06");
  bg.addColorStop(0.5, "#120804");
  bg.addColorStop(1, "#1e0e06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle bronze double frame
  ctx.strokeStyle = "rgba(255, 160, 68, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = "rgba(255, 130, 40, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Glowing geometric sigil crest in upper half
  const cx = w / 2;
  const cy = 148;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = club.accentHex;
  ctx.shadowColor = club.accentHex;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 5;

  // Outer halo ring
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();

  // Distinct geometric polygon per index (0..11)
  const sides = 3 + (club.sigilType % 6);
  const innerRotate = (club.sigilType * Math.PI) / 12;
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = innerRotate + (i / sides) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 || club.sigilType < 6 ? 48 : 30;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner diamond/node accent
  ctx.fillStyle = "#ffe0a8";
  ctx.beginPath();
  ctx.arc(0, 0, 8 + (club.sigilType % 3) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Club Number
  ctx.fillStyle = "#ffb969";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`# ${club.code}`, cx, 260);

  // Gateway name
  ctx.fillStyle = "#fff1db";
  ctx.font = "bold 26px monospace";
  ctx.fillText(club.name, cx, 304);

  // Subtitle
  ctx.fillStyle = "rgba(255, 190, 125, 0.72)";
  ctx.font = "12px monospace";
  ctx.fillText("SELECT TO ENTER", cx, 342);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
