import React from "react";
import {
  AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import tl from "./timeline.json";

const C = theme.colors;
type Seg = { scene: string; text: string; start: number; dur: number; pause: number };
const SEGS = (tl as { segments: Seg[] }).segments;
const SCENES = ["hook", "setup", "count", "money", "reveal", "violin", "kids", "end", "cta"];
const sceneStart = (s: string) => SEGS.find((x) => x.scene === s)!.start;
const sceneEnd = (s: string) => {
  const i = SCENES.indexOf(s);
  return i + 1 < SCENES.length ? sceneStart(SCENES[i + 1]) : 44.4;
};
const segOf = (s: string, k: number) => SEGS.filter((x) => x.scene === s)[k];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};
// spring that starts at time (s)
const useSpringAt = (at: number, cfg: keyof typeof theme.spring = "smooth") => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[cfg] });
};
// 0→1 eased between a and b seconds
const ramp = (t: number, a: number, b: number, ease = theme.ease.inOut) =>
  interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

/* ---------- layers ---------- */
const BgMesh: React.FC<{ warm?: number }> = ({ warm = 1 }) => {
  const { frame } = useT();
  const d1 = Math.sin(frame / 55) * 50, d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bgAlt} 55%, ${C.bg} 100%)` }}>
      <div style={{ position: "absolute", width: 1300, height: 1300, borderRadius: "50%", top: -500, left: -350 + d1,
        filter: "blur(60px)", opacity: warm, background: `radial-gradient(circle, ${C.primary}30, transparent 62%)` }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", bottom: -380, right: -300 - d2,
        filter: "blur(70px)", background: `radial-gradient(circle, ${C.cool}1c, transparent 65%)` }} />
    </AbsoluteFill>
  );
};
const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: C.primary, mixBlendMode: "soft-light", opacity: 0.2 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 22%, transparent 70%, rgba(0,0,0,0.35))" }} />
  </AbsoluteFill>
);
const Grain: React.FC = () => {
  const { frame } = useT();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px",
    backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: 0.07, mixBlendMode: "overlay" }} />;
};
const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)" }} />
);

/* ---------- characters ---------- */
const Person: React.FC<{ x: number; y: number; s: number; color: string; phase: number; dir: number; walking?: boolean; kid?: boolean }> =
  ({ x, y, s, color, phase, dir, walking = true, kid = false }) => {
    const sw = walking ? Math.sin(phase) * 16 : 0;
    const bob = walking ? Math.abs(Math.cos(phase)) * 4 : 0;
    const h = kid ? 0.62 : 1;
    return (
      <g transform={`translate(${x},${y - bob * s}) scale(${s * h * dir},${s * h})`}>
        <line x1={0} y1={-70} x2={-sw} y2={0} stroke={color} strokeWidth={15} strokeLinecap="round" />
        <line x1={0} y1={-70} x2={sw} y2={0} stroke={color} strokeWidth={15} strokeLinecap="round" />
        <rect x={-21} y={-158} width={42} height={96} rx={20} fill={color} />
        <line x1={-4} y1={-140} x2={-4 + sw * 0.8} y2={-84} stroke={color} strokeWidth={12} strokeLinecap="round" />
        <circle cx={0} cy={-182} r={kid ? 26 : 22} fill={color} />
      </g>
    );
  };

const Note: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={13} ry={10} fill={C.primary} transform="rotate(-20)" />
    <rect x={10} y={-52} width={5} height={52} fill={C.primary} />
    <path d="M15 -52 q 22 10 18 34 q -4 -14 -18 -16 z" fill={C.primary} />
  </g>
);

const Violinist: React.FC<{ t: number; playing?: boolean }> = ({ t, playing = true }) => {
  const bow = playing ? Math.sin(t * 5.2) * 46 : 0;
  const sway = Math.sin(t * 1.6) * 2.5;
  return (
    <g transform={`rotate(${sway} 0 -150)`}>
      {/* legs */}
      <rect x={-46} y={-190} width={38} height={190} rx={16} fill="#2F4A6B" />
      <rect x={8} y={-190} width={38} height={190} rx={16} fill="#2F4A6B" />
      <rect x={-54} y={-12} width={50} height={18} rx={9} fill="#1a1a1a" />
      <rect x={6} y={-12} width={50} height={18} rx={9} fill="#1a1a1a" />
      {/* torso */}
      <rect x={-66} y={-420} width={132} height={250} rx={52} fill="#3B3632" />
      {/* head */}
      <rect x={-16} y={-448} width={32} height={34} rx={10} fill="#E0B48E" />
      <circle cx={0} cy={-488} r={50} fill="#E8BE98" />
      {/* cap */}
      <path d="M-52 -500 a 52 52 0 0 1 104 0 z" fill="#1F2A36" />
      <rect x={-6} y={-512} width={92} height={16} rx={8} fill="#1F2A36" />
      {/* violin under chin, held by left arm */}
      <g transform="translate(-38,-405) rotate(-28)">
        <path d="M0 0 c -40 -4 -48 30 -30 44 c -18 14 -16 50 18 52 c 18 2 26 -8 30 -8 c 4 0 12 10 30 8 c 34 -2 36 -38 18 -52 c 18 -14 10 -48 -30 -44 c -12 2 -14 8 -18 8 c -4 0 -6 -6 -18 -8 z"
          fill="#9C4A1A" transform="translate(-120,-12) scale(1.15)" />
        <rect x={-150} y={10} width={150} height={10} rx={5} fill="#2A1508" />
      </g>
      <rect x={-140} y={-440} width={36} height={140} rx={18} fill="#3B3632" transform="rotate(62 -122 -370)" />
      {/* bow arm */}
      <g transform={`translate(${46 + bow * 0.35},-330)`}>
        <rect x={0} y={-12} width={110} height={34} rx={17} fill="#3B3632" transform={`rotate(${-30 + bow * 0.2})`} />
        <line x1={-150 + bow} y1={-150} x2={130 + bow} y2={-40} stroke="#D9C7A6" strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};

/* ---------- crowd + stage ---------- */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CROWD = Array.from({ length: 26 }, (_, i) => ({
  back: i % 2 === 0,
  v: 190 + rnd(i) * 170,
  dir: rnd(i + 50) > 0.5 ? 1 : -1,
  off: rnd(i + 99) * 1400,
  lane: rnd(i + 7),
  shade: 0.75 + rnd(i + 3) * 0.5,
}));

const Stage: React.FC<{ t: number; crowdDim: number; stoppers: number; kids: number; spotlight: number }> =
  ({ t, crowdDim, stoppers, kids, spotlight }) => {
    const floorY = 1290;
    const person = (p: (typeof CROWD)[number], i: number, back: boolean) => {
      if (p.back !== back) return null;
      const span = 1500;
      const raw = (p.off + p.v * t) % span;
      const x = p.dir > 0 ? raw - 210 : 1290 - raw;
      const y = back ? floorY - 150 - p.lane * 70 : floorY + 70 + p.lane * 60;
      const s = back ? 0.62 + p.lane * 0.1 : 1.02 + p.lane * 0.12;
      const col = back ? "#4A433C" : "#6A6158";
      return <Person key={i} x={x} y={y} s={s} color={col} dir={p.dir} phase={t * p.v / 28 + i} />;
    };
    const stopPos = [[-300, -70, 0.78], [-200, -110, 0.7], [250, -90, 0.74], [330, -40, 0.82], [-360, 40, 0.92], [380, 60, 0.95], [190, -140, 0.66]];
    return (
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="spot" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={C.primary} stopOpacity={0.35} />
            <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* platform floor */}
        <rect x={0} y={floorY - 230} width={1080} height={8} fill="#2a231c" />
        <rect x={0} y={floorY + 10} width={1080} height={400} fill="#17120E" />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <line key={k} x1={-200 + k * 300 - ((t * 40) % 300)} y1={floorY + 10} x2={-500 + k * 300 - ((t * 40) % 300)} y2={1700} stroke="#221b14" strokeWidth={3} />
        ))}
        {/* escalator hint */}
        <g opacity={0.5}>
          <path d={`M860 ${floorY - 230} L1080 ${floorY - 520} L1080 ${floorY - 470} L900 ${floorY - 230} Z`} fill="#211a13" />
        </g>
        <ellipse cx={540} cy={floorY - 260} rx={420 * (0.6 + spotlight * 0.4)} ry={640} fill="url(#spot)" opacity={0.4 + spotlight * 0.6} />
        <g opacity={1 - crowdDim}>{CROWD.map((p, i) => person(p, i, true))}</g>
        {/* stoppers */}
        {stopPos.map(([dx, dy, s], i) => {
          const p = interpolate(stoppers, [i / 7, (i + 1) / 7], [0, 1], clamp);
          return (
            <g key={i} opacity={p} transform={`translate(0,${(1 - p) * 30})`}>
              <Person x={540 + dx} y={floorY + dy} s={s} color={C.primary} dir={dx > 0 ? -1 : 1} phase={0} walking={false} />
            </g>
          );
        })}
        <g transform={`translate(540,${floorY})`}>
          <Violinist t={t} />
        </g>
        {/* notes */}
        {[0, 1, 2, 3, 4].map((k) => {
          const life = ((t * 0.55 + k / 5) % 1);
          return <Note key={k} x={420 + Math.sin(k * 2 + t) * 70 - life * 120} y={floorY - 540 - life * 190} s={0.9 + k * 0.08} o={Math.sin(life * Math.PI) * 0.9} />;
        })}
        {/* kids pulled away */}
        {kids > 0 &&
          [0, 1, 2].map((k) => {
            const local = t - (sceneStart("kids") + k * 1.6);
            if (local < 0 || local > 4.2) return null;
            const px = -150 + local * 330;
            const nearV = Math.exp(-Math.pow((px - 540) / 170, 2));
            const lag = 70 + nearV * 140;
            const kx = px - lag;
            const y = floorY + 90 + k * 25;
            return (
              <g key={k} opacity={kids}>
                <line x1={px - 20} y1={y - 120} x2={kx + 14} y2={y - 70} stroke="#8a8075" strokeWidth={6} />
                <Person x={px} y={y} s={1.05} color="#B8AC9C" dir={1} phase={local * 12} />
                <g transform={`translate(${kx},${y})`}>
                  <Person x={0} y={0} s={1.05} color={C.cool} dir={nearV > 0.3 ? -1 : 1} phase={local * 14} walking={nearV < 0.3} kid />
                </g>
              </g>
            );
          })}
        <g opacity={1 - crowdDim}>{CROWD.map((p, i) => person(p, i, false))}</g>
      </svg>
    );
  };

/* ---------- text pieces ---------- */
const Pill: React.FC<{ children: React.ReactNode; at: number; color?: string }> = ({ children, at, color = C.accent }) => {
  const p = useSpringAt(at, "snappy");
  return (
    <div style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.9 + p * 0.1})`,
      padding: "12px 26px", borderRadius: 40, border: `2px solid ${color}55`, background: "rgba(0,0,0,0.35)",
      color, fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 32, letterSpacing: "0.12em" }}>{children}</div>
  );
};
const Big: React.FC<{ text: string; at: number; size?: number; hero?: string; color?: string }> = ({ text, at, size = 104, hero, color = C.text }) => {
  const { frame, fps } = useT();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 26, rowGap: 0, fontFamily: theme.fonts.display,
      fontWeight: 800, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.05, color, textAlign: "center" }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: frame - Math.round(at * fps) - i * 3, fps, config: theme.spring.snappy });
        const isHero = hero && w.replace(/[?.!,]/g, "") === hero;
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 34}px) scale(${0.92 + 0.08 * p})`,
            color: isHero ? C.primary : undefined, textShadow: isHero ? `0 0 50px ${C.glow}` : "0 6px 30px rgba(0,0,0,0.6)" }}>{w}</span>
        );
      })}
    </div>
  );
};
const Counter: React.FC<{ to: number; at: number; dur?: number; fmt: (v: number) => string; size?: number; color?: string; glow?: boolean }> =
  ({ to, at, dur = 1.6, fmt, size = 190, color = C.text, glow }) => {
    const { t } = useT();
    const p = ramp(t, at, at + dur, theme.ease.out);
    const e = useSpringAt(at, "bouncy");
    return (
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: size, color, fontVariantNumeric: "tabular-nums",
        letterSpacing: "-0.04em", lineHeight: 1, opacity: Math.min(1, e * 1.4), transform: `scale(${0.7 + 0.3 * e})`,
        textShadow: glow ? `0 0 60px ${C.glow}, 0 0 120px ${C.primary}33` : "0 8px 40px rgba(0,0,0,0.6)" }}>{fmt(to * p)}</div>
    );
  };
const nf = (v: number, d = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

/* scene wrapper with enter/exit */
const SceneBox: React.FC<{ name: string; top?: number; children: React.ReactNode }> = ({ name, top = 300, children }) => {
  const { t } = useT();
  const a = sceneStart(name) - 0.15, b = sceneEnd(name) - 0.05;
  if (t < a - 0.1 || t > b + 0.1) return null;
  const exit = ramp(t, b - 0.33, b, theme.ease.in);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 22,
      opacity: 1 - exit, transform: `translateY(${-exit * 42}px)` }}>{children}</div>
  );
};

/* ---------- captions (TikTok pages of up to 4 words) ---------- */
type W = { w: string; s: number; e: number };
const PAGES: { words: W[]; s: number; e: number }[] = (() => {
  const pages: { words: W[]; s: number; e: number }[] = [];
  SEGS.forEach((seg) => {
    const words = seg.text.split(" ");
    const tot = words.reduce((a, w) => a + w.length + 1, 0);
    let acc = seg.start;
    const ws = words.map((w) => {
      const d = ((w.length + 1) / tot) * seg.dur;
      const r = { w, s: acc, e: acc + d };
      acc += d;
      return r;
    });
    for (let i = 0; i < ws.length; i += 4) {
      let chunk = ws.slice(i, i + 4);
      if (ws.length - (i + 4) === 1) { chunk = ws.slice(i, i + 5); i++; }
      pages.push({ words: chunk, s: chunk[0].s, e: chunk[chunk.length - 1].e });
    }
  });
  pages.forEach((p, i) => { p.e = i + 1 < pages.length ? Math.min(pages[i + 1].s, p.e + 0.6) : p.e + 0.6; });
  return pages;
})();
const Captions: React.FC = () => {
  const { t, frame, fps } = useT();
  const page = PAGES.find((p) => t >= p.s - 0.05 && t < p.e);
  if (!page) return null;
  const p = spring({ frame: frame - Math.round((page.s - 0.05) * fps), fps, config: theme.spring.snappy });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1440, display: "flex", flexWrap: "wrap", justifyContent: "center",
      columnGap: 20, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 76, lineHeight: 1.12, letterSpacing: "-0.02em",
      opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.94 + 0.06 * p})` }}>
      {page.words.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        const done = t >= w.e;
        return (
          <span key={i} style={{ color: active ? C.primary : done ? C.text : "rgba(247,241,232,0.55)",
            display: "inline-block",
            textShadow: "0 4px 0 rgba(0,0,0,0.65), 0 0 24px rgba(0,0,0,0.8)" }}>{w.w}</span>
        );
      })}
    </div>
  );
};

/* ---------- big overlays ---------- */
const TicketCard: React.FC<{ at: number }> = ({ at }) => {
  const p = useSpringAt(at, "smooth");
  const stamp = useSpringAt(at + 1.6, "bouncy");
  const { frame } = useT();
  return (
    <div style={{ position: "relative", width: 640, padding: "34px 40px", borderRadius: 28, background: "#F4E9DA", color: "#1F1A14",
      opacity: p, transform: `translateY(${(1 - p) * 80}px) rotate(${-4 + Math.sin(frame / 30) * 0.6}deg) scale(${0.9 + 0.1 * p})`,
      boxShadow: "0 40px 80px -20px rgba(0,0,0,0.7)", fontFamily: theme.fonts.body }}>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "0.14em", opacity: 0.6 }}>BOSTON · SYMPHONY HALL</div>
      <div style={{ fontFamily: theme.fonts.display, fontSize: 64, fontWeight: 800, marginTop: 6 }}>Joshua Bell</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 14 }}>
        <div style={{ fontSize: 30, fontWeight: 700, opacity: 0.6 }}>INGRESSO</div>
        <div style={{ fontFamily: theme.fonts.display, fontSize: 84, fontWeight: 900 }}>US$ 100</div>
      </div>
      <div style={{ position: "absolute", right: -26, top: -40, padding: "10px 26px", border: `6px solid #C0392B`, color: "#C0392B",
        borderRadius: 14, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 56, letterSpacing: "0.06em",
        opacity: stamp, transform: `rotate(12deg) scale(${2.2 - 1.2 * stamp})`, background: "rgba(244,233,218,0.9)" }}>LOTADO</div>
    </div>
  );
};

const BigViolin: React.FC<{ at: number }> = ({ at }) => {
  const p = useSpringAt(at, "smooth");
  const { frame } = useT();
  const breathe = 1 + Math.sin(frame / 22) * 0.015;
  return (
    <svg width={520} height={760} viewBox="-260 -380 520 760" style={{ opacity: p, transform: `translateY(${(1 - p) * 90}px) rotate(${(1 - p) * -25 + 8}deg) scale(${(0.8 + 0.2 * p) * breathe})`,
      filter: `drop-shadow(0 0 60px ${C.glow})` }}>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D2782E" /><stop offset="55%" stopColor="#A4481A" /><stop offset="100%" stopColor="#6B2A0C" />
        </linearGradient>
      </defs>
      <path d="M0 -240 C 70 -240 130 -220 125 -150 C 120 -100 85 -85 85 -50 C 85 -20 160 -10 160 90 C 160 190 90 250 0 250 C -90 250 -160 190 -160 90 C -160 -10 -85 -20 -85 -50 C -85 -85 -120 -100 -125 -150 C -130 -220 -70 -240 0 -240 Z" fill="url(#wood)" stroke="#3A1606" strokeWidth={6} />
      <path d="M-40 -20 q -18 50 6 100 M40 -20 q 18 50 -6 100" stroke="#2A0F03" strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={-17} y={-370} width={34} height={330} rx={12} fill="#1E140D" />
      <circle cx={0} cy={-370} r={26} fill="#5A2A10" />
      <rect x={-46} y={140} width={92} height={18} rx={6} fill="#1E140D" />
      {[-12, -4, 4, 12].map((x) => <line key={x} x1={x} y1={-360} x2={x * 1.6} y2={150} stroke="#E9DCC0" strokeWidth={2} />)}
    </svg>
  );
};

const VoteButtons: React.FC<{ at: number }> = ({ at }) => {
  const a = useSpringAt(at, "bouncy"), b = useSpringAt(at + 0.15, "bouncy");
  const { frame } = useT();
  const pulse = 1 + Math.sin(frame / 8) * 0.03;
  const btn = (txt: string, p: number, hero: boolean) => (
    <div style={{ width: 330, padding: "30px 0", borderRadius: 30, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 900,
      fontSize: 84, color: hero ? "#1F1A14" : C.text, background: hero ? C.primary : "rgba(255,255,255,0.08)",
      border: hero ? "none" : "3px solid rgba(255,255,255,0.25)", opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${(0.85 + 0.15 * p) * (hero ? pulse : 1)})`,
      boxShadow: hero ? `0 0 60px ${C.glow}` : "none" }}>{txt}</div>
  );
  return <div style={{ display: "flex", gap: 40 }}>{btn("SIM", a, true)}{btn("NÃO", b, false)}</div>;
};

/* ---------- composition ---------- */
export const Violinista: React.FC = () => {
  const { t } = useT();
  // camera
  const zoomReveal = ramp(t, sceneStart("reveal") - 0.2, sceneStart("reveal") + 0.6) * (1 - ramp(t, sceneStart("violin") - 0.2, sceneStart("violin") + 0.4));
  const push = interpolate(t, [0, 5], [1.12, 1.0], { ...clamp, easing: theme.ease.out });
  const camS = push + zoomReveal * 0.55;
  const camY = zoomReveal * 380;
  const violinScene = ramp(t, sceneStart("violin") - 0.2, sceneStart("violin") + 0.4) * (1 - ramp(t, sceneStart("kids") - 0.3, sceneStart("kids") + 0.2));
  const kids = ramp(t, sceneStart("kids") - 0.2, sceneStart("kids") + 0.3) * (1 - ramp(t, sceneStart("end") - 0.3, sceneStart("end") + 0.2));
  const crowdDim = Math.max(ramp(t, sceneStart("end") - 0.2, sceneStart("end") + 1.2), violinScene * 0.7, kids * 0.65);
  const stoppers = ramp(t, segOf("count", 1).start, segOf("count", 1).start + 1.2, theme.ease.out) * (1 - ramp(t, sceneStart("reveal") - 0.3, sceneStart("reveal")));
  const spotlight = ramp(t, sceneStart("end"), sceneStart("end") + 1.5);
  const blur = violinScene * 14;
  // flash on scene cuts
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.18, 0], clamp)), 0);
  const tm = ramp(t, segOf("setup", 1).start, segOf("setup", 1).start + segOf("setup", 1).dur + 0.2, theme.ease.inOut) * 43;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />
      <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${camS})`, transformOrigin: "50% 62%", filter: blur ? `blur(${blur}px)` : undefined }}>
        <Stage t={t} crowdDim={crowdDim} stoppers={stoppers} kids={kids} spotlight={spotlight} />
      </AbsoluteFill>

      <SceneBox name="hook" top={270}>
        <Pill at={-0.4}>EXPERIMENTO REAL</Pill>
        <Big text="Você pararia pra ouvir?" at={-0.45} size={112} hero="pararia" />
      </SceneBox>

      <SceneBox name="setup" top={270}>
        <Pill at={sceneStart("setup")}>WASHINGTON · 12 JAN 2007 · 7h51</Pill>
        <Big text="Hora do rush no metrô" at={sceneStart("setup") + 0.1} size={92} hero="rush" />
        {t > segOf("setup", 1).start - 0.2 && (
          <Counter to={43} at={segOf("setup", 1).start} dur={0.01} fmt={() => `${String(Math.floor(tm)).padStart(2, "0")}:${String(Math.floor((tm % 1) * 60)).padStart(2, "0")}`} size={150} />
        )}
      </SceneBox>

      <SceneBox name="count" top={210}>
        <Counter to={1097} at={sceneStart("count")} dur={1.8} fmt={(v) => nf(Math.round(v))} size={200} />
        <Big text="pessoas passaram" at={sceneStart("count") + 0.3} size={66} color={C.textDim} />
        {t > segOf("count", 1).start - 0.2 && (
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 50 }}>
            <Counter to={7} at={segOf("count", 1).start} dur={0.6} fmt={(v) => `${Math.round(v)}`} size={150} color={C.primary} glow />
            <Big text="pararam" at={segOf("count", 1).start + 0.2} size={80} />
          </div>
        )}
      </SceneBox>

      <SceneBox name="money" top={330}>
        <Pill at={sceneStart("money")}>DINHEIRO NA CAIXA DO VIOLINO</Pill>
        <Counter to={32.17} at={sceneStart("money")} dur={1.5} fmt={(v) => `US$ ${nf(v, 2)}`} size={170} color={C.primary} glow />
        <Big text="(27 pessoas deram moedas)" at={sceneStart("money") + 0.6} size={46} color={C.textDim} />
      </SceneBox>

      <SceneBox name="reveal" top={230}>
        <Pill at={sceneStart("reveal")} color={C.primary}>O VIOLINISTA ERA</Pill>
        <Big text="Joshua Bell" at={sceneStart("reveal") + 0.1} size={150} hero="Bell" />
        {t > segOf("reveal", 1).start - 0.3 && <div style={{ marginTop: 30 }}><TicketCard at={segOf("reveal", 1).start} /></div>}
      </SceneBox>

      <SceneBox name="violin" top={200}>
        <Pill at={sceneStart("violin")}>STRADIVARIUS · 1713</Pill>
        <BigViolin at={sceneStart("violin") + 0.05} />
        <Counter to={3.5} at={sceneStart("violin") + 1.2} dur={1.6} fmt={(v) => `US$ ${nf(v, 1)} mi`} size={130} color={C.primary} glow />
      </SceneBox>

      <SceneBox name="kids" top={300}>
        <Big text="Quem tentava parar?" at={sceneStart("kids")} size={96} />
        {t > segOf("kids", 0).start + 1.6 && <Big text="As crianças. Todas." at={segOf("kids", 0).start + 1.7} size={96} hero="crianças." />}
      </SceneBox>

      <SceneBox name="end" top={320}>
        <Big text="O que mais a gente está perdendo?" at={sceneStart("end") + 1.6} size={96} hero="perdendo?" />
      </SceneBox>

      <SceneBox name="cta" top={330}>
        <Big text="Você teria parado?" at={sceneStart("cta")} size={110} />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: The Washington Post, "Pearls Before Breakfast" (2007)
        </div>
      </SceneBox>

      <Captions />
      <Grade />
      <AbsoluteFill style={{ background: "#FFF3DC", opacity: flash, pointerEvents: "none" }} />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};
