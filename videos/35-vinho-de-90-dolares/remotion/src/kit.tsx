import React from "react";
import {
  AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import tl from "./timeline.json";

export const C = theme.colors;
export type Seg = { scene: string; text: string; start: number; dur: number; pause: number };
export const SEGS = (tl as { segments: Seg[] }).segments;
export const SCENES = SEGS.map((x) => x.scene).filter((v, i, a) => a.indexOf(v) === i);
export const TOTAL = Math.round(((tl as { total: number }).total + 0.6) * 30) / 30;
export const sceneStart = (s: string) => SEGS.find((x) => x.scene === s)!.start;
export const sceneEnd = (s: string) => {
  const i = SCENES.indexOf(s);
  return i + 1 < SCENES.length ? sceneStart(SCENES[i + 1]) : TOTAL;
};
export const segOf = (s: string, k: number) => SEGS.filter((x) => x.scene === s)[k];
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};
// spring that starts at time (s)
export const useSpringAt = (at: number, cfg: keyof typeof theme.spring = "smooth") => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[cfg] });
};
// 0→1 eased between a and b seconds
export const ramp = (t: number, a: number, b: number, ease = theme.ease.inOut) =>
  interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

/* ---------- layers ---------- */
export const BgMesh: React.FC<{ warm?: number }> = ({ warm = 1 }) => {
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
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: C.primary, mixBlendMode: "soft-light", opacity: 0.2 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 22%, transparent 70%, rgba(0,0,0,0.35))" }} />
  </AbsoluteFill>
);
export const Grain: React.FC = () => {
  const { frame } = useT();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px",
    backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: 0.07, mixBlendMode: "overlay" }} />;
};
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)" }} />
);

/* ---------- characters ---------- */
export const Person: React.FC<{ x: number; y: number; s: number; color: string; phase: number; dir: number; walking?: boolean; kid?: boolean }> =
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

export const Note: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={13} ry={10} fill={C.primary} transform="rotate(-20)" />
    <rect x={10} y={-52} width={5} height={52} fill={C.primary} />
    <path d="M15 -52 q 22 10 18 34 q -4 -14 -18 -16 z" fill={C.primary} />
  </g>
);

/* ---------- text pieces ---------- */
export const Pill: React.FC<{ children: React.ReactNode; at: number; color?: string }> = ({ children, at, color = C.accent }) => {
  const p = useSpringAt(at, "snappy");
  return (
    <div style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${0.9 + p * 0.1})`,
      padding: "12px 26px", borderRadius: 40, border: `2px solid ${color}55`, background: "rgba(0,0,0,0.35)",
      color, fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 32, letterSpacing: "0.12em" }}>{children}</div>
  );
};
export const Big: React.FC<{ text: string; at: number; size?: number; hero?: string; color?: string }> = ({ text, at, size = 104, hero, color = C.text }) => {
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
export const Counter: React.FC<{ to: number; at: number; dur?: number; fmt: (v: number) => string; size?: number; color?: string; glow?: boolean }> =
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
export const nf = (v: number, d = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

/* scene wrapper with enter/exit */
export const SceneBox: React.FC<{ name: string; top?: number; children: React.ReactNode }> = ({ name, top = 300, children }) => {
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
export type W = { w: string; s: number; e: number };
export const PAGES: { words: W[]; s: number; e: number }[] = (() => {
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
export const Captions: React.FC = () => {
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

export const VoteButtons: React.FC<{ at: number }> = ({ at }) => {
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
