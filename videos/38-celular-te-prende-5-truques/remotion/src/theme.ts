import { Easing } from "remotion";
import { staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
for (const w of ["600", "800", "900"]) loadFont({ family: "Outfit", url: staticFile(`fonts/outfit-latin-${w}-normal.woff2`), weight: w });
for (const w of ["500", "700"]) loadFont({ family: "Inter", url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: w });
const display = "Outfit";
const body = "Inter";
export const theme = {
  colors: {
    bg: "#0B0908", bgAlt: "#1D1711", primary: "#FF7A1A", accent: "#F4E9DA",
    text: "#F7F1E8", textDim: "#A89B8A", crowd: "#5B5248", glow: "rgba(255,122,26,0.45)",
    cool: "#6FA8DC",
  },
  fonts: { display, body },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
