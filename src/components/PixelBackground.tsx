"use client";

import { motion } from "framer-motion";

interface StarDef {
  top: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

const STARS: StarDef[] = [
  { top: "10%", left: "6%", size: 2, duration: 3.4, delay: 0.2, color: "#eaf6ff" },
  { top: "14%", left: "16%", size: 3, duration: 4.1, delay: 1.1, color: "#cfefff" },
  { top: "9%", left: "34%", size: 2, duration: 2.9, delay: 0.5, color: "#ffffff" },
  { top: "16%", left: "46%", size: 2, duration: 3.8, delay: 1.7, color: "#d6f2ff" },
  { top: "11%", left: "58%", size: 2, duration: 3.2, delay: 0.8, color: "#eaf6ff" },
  { top: "8%", left: "71%", size: 3, duration: 4.5, delay: 0.3, color: "#d8f6ff" },
  { top: "15%", left: "79%", size: 2, duration: 3.6, delay: 1.9, color: "#ffffff" },
  { top: "12%", left: "92%", size: 2, duration: 3.0, delay: 0.6, color: "#bce8fc" },
  { top: "24%", left: "10%", size: 2, duration: 4.2, delay: 1.4, color: "#d8f3ff" },
  { top: "29%", left: "41%", size: 2, duration: 3.3, delay: 2.1, color: "#eaf6ff" },
  { top: "22%", left: "64%", size: 2, duration: 3.9, delay: 0.9, color: "#b6e5fb" },
  { top: "31%", left: "77%", size: 2, duration: 4.4, delay: 1.5, color: "#eaf6ff" },
  { top: "26%", left: "90%", size: 2, duration: 3.1, delay: 0.1, color: "#ffffff" },
  { top: "38%", left: "18%", size: 2, duration: 4.6, delay: 1.8, color: "#cfefff" },
  { top: "42%", left: "84%", size: 2, duration: 3.7, delay: 0.4, color: "#d8f3ff" },
  { top: "19%", left: "3%", size: 2, duration: 3.5, delay: 1.2, color: "#b5ec6e" },
  { top: "13%", left: "85%", size: 2, duration: 4.0, delay: 2.3, color: "#b5ec6e" },
];

const PARTICLES = [
  { left: "14%", bottom: "16%", delay: 0, duration: 9 },
  { left: "31%", bottom: "12%", delay: 2.2, duration: 11 },
  { left: "52%", bottom: "18%", delay: 1.1, duration: 10 },
  { left: "68%", bottom: "14%", delay: 3.4, duration: 8.5 },
  { left: "86%", bottom: "19%", delay: 1.9, duration: 12 },
];

function PixelCloudLarge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`crisp-pixels ${className ?? ""}`}
      aria-hidden="true"
    >
      <rect x="44" y="0" width="28" height="8" fill="#d9e5ed" />
      <rect x="28" y="8" width="60" height="8" fill="#d9e5ed" />
      <rect x="12" y="16" width="96" height="8" fill="#cedce6" />
      <rect x="0" y="24" width="120" height="8" fill="#b8cedd" />
      <rect x="4" y="32" width="112" height="8" fill="#89aec9" />
      {/* Highlights */}
      <rect x="44" y="0" width="20" height="4" fill="#edf4f8" />
      <rect x="28" y="8" width="28" height="4" fill="#e6f0f6" />
    </svg>
  );
}

function PixelCloudMedium({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`crisp-pixels ${className ?? ""}`}
      aria-hidden="true"
    >
      <rect x="28" y="0" width="32" height="8" fill="#a8cbde" />
      <rect x="16" y="8" width="64" height="8" fill="#9bc2d9" />
      <rect x="0" y="16" width="96" height="8" fill="#84b2cf" />
      <rect x="8" y="24" width="80" height="8" fill="#6396b9" />
      <rect x="28" y="0" width="20" height="4" fill="#c7e0ee" />
    </svg>
  );
}

function PixelCloudSmall({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 84 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`crisp-pixels ${className ?? ""}`}
      aria-hidden="true"
    >
      <rect x="24" y="0" width="28" height="7" fill="#7cb1d4" opacity="0.8" />
      <rect x="12" y="7" width="60" height="7" fill="#6ca4cb" opacity="0.82" />
      <rect x="0" y="14" width="84" height="7" fill="#5992be" opacity="0.85" />
      <rect x="6" y="21" width="72" height="7" fill="#467da9" opacity="0.85" />
    </svg>
  );
}

function CampusSkyline() {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="crisp-pixels block w-full h-[108px] sm:h-[132px] md:h-[155px] lg:h-[172px]"
      aria-hidden="true"
    >
      {/* Distant back layer silhouette */}
      <g fill="#123a75">
        <rect x="0" y="110" width="90" height="50" />
        <rect x="80" y="88" width="110" height="72" />
        <rect x="270" y="96" width="95" height="64" />
        <rect x="405" y="72" width="115" height="88" />
        <rect x="595" y="84" width="90" height="76" />
        <rect x="765" y="86" width="105" height="74" />
        <rect x="920" y="68" width="130" height="92" />
        <rect x="1150" y="92" width="120" height="68" />
        <rect x="1290" y="78" width="150" height="82" />
      </g>

      {/* Mid layer blocks */}
      <g fill="#0c2859">
        <rect x="0" y="122" width="160" height="38" />
        <rect x="330" y="110" width="110" height="50" />
        <rect x="515" y="102" width="75" height="58" />
        <rect x="855" y="100" width="100" height="60" />
        <rect x="1030" y="106" width="95" height="54" />
        <rect x="1310" y="112" width="130" height="48" />
      </g>

      {/* Foreground main campus skyline */}
      <g fill="#07193d">
        {/* Left block */}
        <rect x="0" y="132" width="1440" height="28" />
        <rect x="165" y="74" width="118" height="66" />
        <rect x="204" y="60" width="44" height="14" />
        <rect x="218" y="48" width="16" height="12" />
        {/* Low wing left */}
        <rect x="283" y="104" width="105" height="36" />
        <rect x="415" y="90" width="122" height="50" />

        {/* Central iconic gabled campus hall */}
        <rect x="588" y="82" width="264" height="58" />
        <polygon points="628,82 720,44 812,82" />
        <rect x="652" y="68" width="136" height="16" />
        <rect x="698" y="54" width="44" height="16" />

        {/* Right campus blocks */}
        <rect x="888" y="102" width="118" height="38" />
        <rect x="1036" y="78" width="136" height="62" />
        <rect x="1084" y="66" width="52" height="12" />
        <rect x="1172" y="96" width="112" height="44" />
        <rect x="1335" y="106" width="105" height="34" />
      </g>

      {/* Glowing pixel windows */}
      {/* Left tower */}
      <rect x="184" y="90" width="10" height="10" fill="#8adcf5" />
      <rect x="208" y="90" width="10" height="10" fill="#eaf6ff" />
      <rect x="234" y="90" width="10" height="10" fill="#9ce3f7" />
      <rect x="220" y="64" width="9" height="9" fill="#f5c542" />
      <rect x="184" y="110" width="10" height="10" fill="#5da9cc" />
      <rect x="256" y="110" width="10" height="10" fill="#8adcf5" />

      {/* Left low wing */}
      <rect x="438" y="104" width="9" height="9" fill="#7ccceb" />
      <rect x="462" y="104" width="9" height="9" fill="#b5ec6e" />
      <rect x="486" y="104" width="9" height="9" fill="#7ccceb" />

      {/* Central campus hall windows */}
      <rect x="652" y="92" width="10" height="10" fill="#9de3f8" />
      <rect x="678" y="92" width="12" height="12" fill="#b5ec6e" />
      <rect x="708" y="92" width="12" height="12" fill="#eaf6ff" />
      <rect x="738" y="92" width="12" height="12" fill="#b5ec6e" />
      <rect x="768" y="92" width="10" height="10" fill="#9de3f8" />

      <rect x="652" y="114" width="10" height="10" fill="#eaf6ff" />
      <rect x="684" y="114" width="10" height="10" fill="#79cbe8" />
      <rect x="716" y="114" width="10" height="10" fill="#f5c542" />
      <rect x="748" y="114" width="10" height="10" fill="#79cbe8" />
      <rect x="774" y="114" width="10" height="10" fill="#f5c542" />

      {/* Right mid wing */}
      <rect x="912" y="116" width="9" height="9" fill="#7ccceb" />
      <rect x="938" y="116" width="9" height="9" fill="#b5ec6e" />
      <rect x="964" y="116" width="9" height="9" fill="#9de3f8" />

      {/* Right tower */}
      <rect x="1062" y="94" width="10" height="10" fill="#8adcf5" />
      <rect x="1090" y="94" width="10" height="10" fill="#eaf6ff" />
      <rect x="1120" y="94" width="10" height="10" fill="#8adcf5" />
      <rect x="1076" y="114" width="10" height="10" fill="#f5c542" />
      <rect x="1104" y="114" width="10" height="10" fill="#7ccceb" />
      <rect x="1132" y="114" width="10" height="10" fill="#b5ec6e" />
      <rect x="1202" y="112" width="9" height="9" fill="#7ccceb" />
      <rect x="1228" y="112" width="9" height="9" fill="#eaf6ff" />

      {/* Ground foundation */}
      <rect x="0" y="140" width="1440" height="20" fill="#061436" />
    </svg>
  );
}

export function PixelBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle twinkling stars */}
      {STARS.map((star, idx) => (
        <span
          key={idx}
          className="animate-twinkle absolute block"
          style={
            {
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              backgroundColor: star.color,
              "--twinkle-duration": `${star.duration}s`,
              "--twinkle-delay": `${star.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Gentle rising ambient pixel motes */}
      {PARTICLES.map((p, idx) => (
        <motion.span
          key={idx}
          className="absolute block h-1.5 w-1.5 bg-[#b5ec6e]/35"
          style={{ left: p.left, bottom: p.bottom }}
          animate={{
            y: [0, -110, -200],
            opacity: [0, 0.55, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}

      {/* Glowing pixel moon behind upper-left of hero heading */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        className="absolute top-[11%] left-[12%] sm:left-[18%] lg:left-[23%] h-28 w-28 sm:h-40 sm:w-40 md:h-44 md:w-44 rounded-full moon-glow"
        style={{
          background:
            "radial-gradient(circle at 38% 36%, #f4fad4 0%, #e4f5a8 58%, #cbe999 100%)",
        }}
      >
        {/* Subtle pixel crater squares */}
        <span className="absolute top-[28%] left-[32%] h-2.5 w-2.5 sm:h-3 sm:w-3 bg-[#c9df8f]/65" />
        <span className="absolute top-[48%] left-[18%] h-2 w-2 bg-[#c9df8f]/50" />
        <span className="absolute bottom-[24%] right-[28%] h-3 w-3 bg-[#c9df8f]/45" />
      </motion.div>

      {/* Floating pixel clouds */}
      <motion.div
        className="absolute top-[18%] right-[4%] sm:right-[7%] w-24 sm:w-36 md:w-40 opacity-95"
        animate={{ x: [0, -18, 0], y: [0, -4, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      >
        <PixelCloudLarge />
      </motion.div>

      <motion.div
        className="absolute top-[44%] left-[3%] sm:left-[7%] w-20 sm:w-28 md:w-32 opacity-85"
        animate={{ x: [0, 16, 0], y: [0, 3, 0] }}
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
      >
        <PixelCloudMedium />
      </motion.div>

      <motion.div
        className="hidden sm:block absolute bottom-[28%] right-[8%] sm:right-[11%] w-20 md:w-28 opacity-80"
        animate={{ x: [0, -12, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      >
        <PixelCloudSmall />
      </motion.div>

      {/* Subtle horizon haze right above skyline */}
      <div
        className="absolute bottom-0 inset-x-0 h-56 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(82,182,221,0) 0%, rgba(102,200,235,0.16) 65%, rgba(6,20,54,0.4) 100%)",
        }}
      />

      {/* Campus skyline silhouette */}
      <div className="absolute bottom-0 inset-x-0">
        <CampusSkyline />
      </div>
    </div>
  );
}
