export interface ClubGatewayData {
  index: number;
  id: string;
  code: string;
  name: string;
  subtitle: string;
  sigilType: number; // 0..11 distinct placeholder geometric crest
  angle: number;
  x: number;
  z: number;
  accentHex: string;
}

export const CHAMBER_CONSTANTS = {
  PILLAR_RADIUS: 18.5,
  CHAMBER_RADIUS: 31,
  CHAMBER_HEIGHT: 34,
  ENTITY_Y: 11.4,
  PILLAR_COUNT: 12,
} as const;

const ACCENT_SHADES = [
  "#ff9d3b",
  "#f0852e",
  "#ffa94d",
  "#e6772e",
  "#ffb35c",
  "#e86f2c",
  "#ff9233",
  "#f28c38",
  "#ffa142",
  "#e07128",
  "#ffae52",
  "#ed7d31",
];

/**
 * Temporary placeholder data for the 12 radial club gateway pillars.
 * No real NST club names or logos are invented here — replace entries
 * when official club metadata is supplied.
 */
export const CLUB_GATEWAYS: ClubGatewayData[] = Array.from(
  { length: CHAMBER_CONSTANTS.PILLAR_COUNT },
  (_, index) => {
    const num = String(index + 1).padStart(2, "0");
    // Offset slightly so Pillar 01 starts cleanly angled behind-left of the hero axis
    const angle = (2 * Math.PI * index) / CHAMBER_CONSTANTS.PILLAR_COUNT + Math.PI / 12;
    return {
      index,
      id: `club-${num}`,
      code: num,
      name: `GATEWAY ${num}`,
      subtitle: "CLUB DIMENSION · PENDING",
      sigilType: index % 12,
      angle,
      x: Math.cos(angle) * CHAMBER_CONSTANTS.PILLAR_RADIUS,
      z: Math.sin(angle) * CHAMBER_CONSTANTS.PILLAR_RADIUS,
      accentHex: ACCENT_SHADES[index % ACCENT_SHADES.length],
    };
  }
);
