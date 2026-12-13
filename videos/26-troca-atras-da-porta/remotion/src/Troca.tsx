import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";

type Look = { shirt: string; pants: string; hair: string; skin: string; h: number };
const A: Look = { shirt: "#C8553D", pants: "#2F4A6B", hair: "#2B1D14", skin: "#E8BE98", h: 1.0 };
const B: Look = { shirt: "#3D8C6E", pants: "#9C8A6A", hair: "#D9B36C", skin: "#F0C9A6", h: 0.93 };
const SUBJ: Look = { shirt: "#7A7F8C", pants: "#3A3A44", hair: "#4A3020", skin: "#C99572", h: 0.97 };
const CARRIER: Look = { shirt: "#5A5148", pants: "#34302B", hair: "#222", skin: "#D7A882", h: 1.0 };

const Human: React.FC<{ x: number; y: number; s?: number; look: Look; dir?: number; point?: number; talk?: number; walk?: number; opacity?: number }> =
  ({ x, y, s = 1, look, dir = 1, point = 0, talk = 0, walk }) => {
    const sw = walk !== undefined ? Math.sin(walk) * 18 : 0;
    const k = s * look.h;
    const arm = -20 - point * 70;
    return (
      <g transform={`translate(${x},${y}) scale(${k * dir},${k})`}>
        <line x1={-14} y1={-200} x2={-18 - sw} y2={-4} stroke={look.pants} strokeWidth={30} strokeLinecap="round" />
        <line x1={14} y1={-200} x2={18 + sw} y2={-4} stroke={look.pants} strokeWidth={30} strokeLinecap="round" />
        <rect x={-58} y={-430} width={116} height={250} rx={48} fill={look.shirt} />
        <g transform={`rotate(${arm} 40 -400)`}>
          <rect x={30} y={-410} width={30} height={170} rx={15} fill={look.shirt} />
          <circle cx={45} cy={-238} r={15} fill={look.skin} />
        </g>
        <rect x={-14} y={-458} width={28} height={34} rx={10} fill={look.skin} />
        <circle cx={0} cy={-500} r={46} fill={look.skin} />
        <path d="M-47 -505 a 47 47 0 0 1 94 0 q -40 -14 -94 0 z" fill={look.hair} />
        <circle cx={22} cy={-502} r={5} fill="#1a1a1a" />
        <ellipse cx={30} cy={-474} rx={9} ry={2 + talk * 6} fill="#5a2a1a" />
      </g>
    );
  };

const Door: React.FC<{ x: number; y: number; t: number; legs: [Look, Look]; opacity?: number }> = ({ x, y, t, legs, opacity = 1 }) => {
  const w = 300, h = 560, bottom = y - 150;
  const walk = t * 11;
  return (
    <g>
      {/* legs under the door */}
      {[-w / 2 + 40, w / 2 - 40].map((dx, i) => (
        <g key={i}>
          <line x1={x + dx - 10} y1={bottom} x2={x + dx - 14 - Math.sin(walk + i) * 22} y2={y - 4} stroke={legs[i].pants} strokeWidth={30} strokeLinecap="round" />
          <line x1={x + dx + 10} y1={bottom} x2={x + dx + 14 + Math.sin(walk + i) * 22} y2={y - 4} stroke={legs[i].pants} strokeWidth={30} strokeLinecap="round" />
        </g>
      ))}
      <g opacity={opacity}>
        <rect x={x - w / 2} y={bottom - h} width={w} height={h} rx={10} fill="#8A5A34" stroke="#4A2C14" strokeWidth={8} />
        <rect x={x - w / 2 + 34} y={bottom - h + 40} width={w - 68} height={210} rx={8} fill="none" stroke="#6A4022" strokeWidth={8} />
        <rect x={x - w / 2 + 34} y={bottom - h + 290} width={w - 68} height={220} rx={8} fill="none" stroke="#6A4022" strokeWidth={8} />
        <circle cx={x + w / 2 - 40} cy={bottom - h / 2} r={14} fill="#E8C46A" />
      </g>
    </g>
  );
};

const FLOOR = 1300, AX = 380, SX = 730;
// door passes: [start, end] seconds, swap at the moment the door covers AX
const pass = (t: number, a: number, b: number) => {
  const p = interpolate(t, [a, b], [0, 1], clamp);
  return { p, x: interpolate(p, [0, 1], [-260, 1340]), active: t > a - 0.1 && t < b + 0.1 };
};

const Campus: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={560} width={1080} height={FLOOR - 560} fill="#151a26" opacity={0.0} />
    {/* building with columns */}
    <g opacity={0.55}>
      <path d={`M120 820 L540 640 L960 820 Z`} fill="#232838" />
      <rect x={150} y={820} width={780} height={40} fill="#262c3d" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={190 + i * 135} y={860} width={44} height={250} fill="#2a3043" />)}
      <rect x={130} y={1110} width={820} height={40} fill="#262c3d" />
    </g>
    {/* trees */}
    {[60, 1010].map((x, i) => (
      <g key={i} transform={`translate(${x},${FLOOR - 40}) rotate(${Math.sin(t * 0.8 + i) * 1.5})`}>
        <rect x={-14} y={-300} width={28} height={300} fill="#3a2b1e" />
        <circle cx={0} cy={-360} r={120} fill="#24452f" />
        <circle cx={-60} cy={-300} r={80} fill="#2b5238" />
        <circle cx={60} cy={-310} r={85} fill="#2b5238" />
      </g>
    ))}
    <rect x={0} y={FLOOR - 20} width={1080} height={500} fill="#1a1712" />
    <path d={`M0 ${FLOOR - 20} L1080 ${FLOOR - 20} L1080 ${FLOOR + 30} L0 ${FLOOR + 60} Z`} fill="#26221b" />
  </g>
);

const Bubble: React.FC<{ x: number; y: number; text: string; o: number }> = ({ x, y, text, o }) => (
  <g opacity={o} transform={`translate(${x},${y}) scale(${0.8 + 0.2 * o})`}>
    <rect x={-70} y={-60} width={140} height={90} rx={30} fill="#F4E9DA" />
    <path d="M-10 28 L-30 60 L14 28 Z" fill="#F4E9DA" />
    <text x={0} y={8} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={900} fontSize={56} fill="#1F1A14">{text}</text>
  </g>
);

const Stage: React.FC<{ t: number }> = ({ t }) => {
  const hookPass = pass(t, 3.7, 5.6);
  const d0 = segOf("door", 0), d1 = segOf("door", 1);
  const mainPass = pass(t, d0.start + 0.5, d0.start + d0.dur + 0.1);
  const replay = pass(t, d1.start + 0.1, d1.start + d1.dur + 0.1);
  // who stands at AX
  const doorX = (pp: ReturnType<typeof pass>) => pp.x;
  let who: Look = A;
  const swapped = (pp: ReturnType<typeof pass>) => pp.active ? doorX(pp) > AX : t > 0 && false;
  if (t < sceneStart("setup")) who = hookPass.active ? (swapped(hookPass) ? B : A) : t > 5.6 ? B : A;
  else if (t < d0.start + 0.5) who = A;
  else if (t < d1.start) who = mainPass.active && !swapped(mainPass) ? A : B;
  else who = replay.active && !swapped(replay) ? A : B;
  const cur = t < sceneStart("setup") ? hookPass : t < d1.start ? mainPass : replay;
  const legs: [Look, Look] = cur.active && doorX(cur) > AX ? [A, CARRIER] : [B, CARRIER];
  const xray = t >= d1.start ? 0.35 : 1;
  const talkA = Math.max(0, Math.sin(t * 14)) * (Math.sin(t * 1.3) > 0 ? 1 : 0);
  const pointS = ramp(t, 8.5, 9.3) ;
  const bubbleQ = ramp(t, 0, 0.3) * (1 - ramp(t, 3.4, 3.7));
  const bubbleQ2 = t > 5.6 && t < 6.9 ? ramp(t, 5.6, 5.9) : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Campus t={t} />
      <ellipse cx={AX} cy={FLOOR + 6} rx={90} ry={16} fill="rgba(0,0,0,0.35)" />
      <ellipse cx={SX} cy={FLOOR + 6} rx={90} ry={16} fill="rgba(0,0,0,0.35)" />
      <Human x={AX} y={FLOOR} look={who} dir={1} talk={talkA} />
      <Human x={SX} y={FLOOR} look={SUBJ} dir={-1} point={pointS} talk={0} />
      <Bubble x={AX + 70} y={FLOOR - 640} text="?" o={bubbleQ} />
      <Bubble x={SX - 40} y={FLOOR - 640} text="!?" o={bubbleQ2} />
      {cur.active && <Door x={doorX(cur)} y={FLOOR + 40} t={t} legs={legs} opacity={xray} />}
      {cur.active && xray < 1 && doorX(cur) > AX && (
        <Human x={doorX(cur) - 110} y={FLOOR + 40} s={0.95} look={A} dir={1} walk={t * 11} />
      )}
    </svg>
  );
};

/* ---------- overlay panels ---------- */
const DiffPanel: React.FC = () => {
  const s0 = sceneStart("diff");
  const a = useSpringAt(s0 - 0.1), b = useSpringAt(s0 + 0.1);
  const rows = ["ROUPA", "ALTURA", "VOZ"];
  const { t } = useT();
  const card = (look: Look, p: number, label: string) => (
    <div style={{ width: 400, height: 600, borderRadius: 32, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
      opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})`, overflow: "hidden", position: "relative",
      boxShadow: "0 40px 80px -20px rgba(0,0,0,0.6)" }}>
      <svg width={400} height={600}><Human x={200} y={560} s={0.95} look={look} talk={Math.max(0, Math.sin(t * 12))} /></svg>
      <div style={{ position: "absolute", top: 22, left: 0, right: 0, textAlign: "center", fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: C.textDim }}>{label}</div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ display: "flex", gap: 40 }}>{card(A, a, "ANTES")}{card(B, b, "DEPOIS")}</div>
      <div style={{ display: "flex", gap: 22 }}>
        {rows.map((r, i) => {
          const segd = segOf("diff", 0);
          const p = useSpringAt(segd.start + i * 1.05, "bouncy");
          return (
            <div key={r} style={{ padding: "16px 30px", borderRadius: 22, background: i === 2 ? C.primary : "rgba(255,255,255,0.08)",
              color: i === 2 ? "#1F1A14" : C.text, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 44,
              opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>{r} ≠</div>
          );
        })}
      </div>
    </div>
  );
};

const PeopleGrid: React.FC = () => {
  const s0 = sceneStart("count");
  const { t } = useT();
  const missed = new Set([0, 2, 3, 6, 8, 9, 12, 13]); // 8 of 15
  return (
    <svg width={900} height={560} viewBox="0 0 900 560">
      {Array.from({ length: 15 }, (_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const appear = ramp(t, s0 - 0.1 + i * 0.05, s0 + 0.2 + i * 0.05, theme.ease.out);
        const color = ramp(t, s0 + 1.0 + i * 0.05, s0 + 1.3 + i * 0.05);
        const isMissed = missed.has(i);
        const fill = isMissed ? (color > 0.5 ? C.primary : "#6A6158") : "#6A6158";
        return (
          <g key={i} opacity={appear * (isMissed || color < 0.5 ? 1 : 0.45)} transform={`translate(${90 + col * 180},${185 + row * 175 + (1 - appear) * 30})`}>
            <circle cx={0} cy={-112} r={26} fill={fill} />
            <path d="M-46 0 v-30 a46 46 0 0 1 92 0 v30 z" fill={fill} />
          </g>
        );
      })}
    </svg>
  );
};

const SummaryPanel: React.FC = () => {
  const s0 = sceneStart("why");
  const a = useSpringAt(s0), b = useSpringAt(s0 + 2.2, "bouncy");
  const { t } = useT();
  const blur = ramp(t, s0 + 1.4, s0 + 2.4) * 10;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <div style={{ width: 380, height: 470, borderRadius: 28, background: "rgba(255,255,255,0.06)", opacity: a, transform: `translateY(${(1 - a) * 50}px)`, position: "relative", overflow: "hidden" }}>
          <svg width={380} height={470} style={{ filter: `blur(${blur}px)` }}><Human x={190} y={440} s={0.75} look={A} /></svg>
          <div style={{ position: "absolute", top: 18, width: "100%", textAlign: "center", fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 26, letterSpacing: "0.12em", color: C.textDim }}>O QUE VOCÊ VIU</div>
        </div>
        <svg width={70} height={60} style={{ opacity: b }}><path d="M5 30 H55 M38 10 L58 30 L38 50" stroke={C.text} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ width: 380, height: 470, borderRadius: 18, background: "#F6E27A", color: "#2A2410", padding: 34, boxSizing: "border-box",
          opacity: b, transform: `rotate(${3 + (1 - b) * 10}deg) scale(${0.7 + 0.3 * b})`, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.7)", fontFamily: theme.fonts.display }}>
          <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: "0.12em", opacity: 0.6 }}>O QUE O CÉREBRO GUARDOU</div>
          <div style={{ fontWeight: 800, fontSize: 64, lineHeight: 1.05, marginTop: 40 }}>“um cara pedindo informação”</div>
        </div>
      </div>
    </div>
  );
};

export const Troca: React.FC = () => {
  const { t } = useT();
  const overlay = ramp(t, sceneStart("diff") - 0.3, sceneStart("diff") + 0.2);
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const push = interpolate(t, [0, 7], [1.1, 1.0], { ...clamp, easing: theme.ease.out });
  const doorZoom = ramp(t, sceneStart("door") - 0.2, sceneStart("door") + 0.6) * 0.08;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />
      <AbsoluteFill style={{ transform: `scale(${push + doorZoom})`, transformOrigin: "50% 66%", opacity: 1 - overlay * 0.75, filter: overlay ? `blur(${overlay * 16}px)` : undefined }}>
        <Stage t={t} />
      </AbsoluteFill>

      <SceneBox name="hook" top={250}>
        <Pill at={-0.4}>TESTE DE ATENÇÃO</Pill>
        <Big text="Você perceberia a troca?" at={-0.45} size={112} hero="troca?" />
      </SceneBox>
      <SceneBox name="setup" top={250}>
        <Pill at={sceneStart("setup")}>UNIVERSIDADE CORNELL · EUA · 1998</Pill>
        <Big text="Ele só quer uma informação" at={sceneStart("setup") + 0.1} size={92} hero="informação" />
      </SceneBox>
      <SceneBox name="door" top={250}>
        <Big text="Uma porta passa no meio" at={sceneStart("door")} size={96} hero="porta" />
        {t > segOf("door", 1).start - 0.2 && <Pill at={segOf("door", 1).start} color={C.primary}>REPLAY · ATRÁS DA PORTA</Pill>}
      </SceneBox>
      <SceneBox name="diff" top={300}><DiffPanel /></SceneBox>
      <SceneBox name="count" top={260}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
          <Counter to={8} at={sceneStart("count") + 0.9} dur={0.8} fmt={(v) => `${Math.round(v)}`} size={190} color={C.primary} glow />
          <Big text="de 15" at={sceneStart("count") + 1.0} size={110} />
        </div>
        <Big text="não perceberam nada" at={sceneStart("count") + 1.3} size={64} color={C.textDim} />
        <PeopleGrid />
      </SceneBox>
      <SceneBox name="why" top={290}>
        <Big text="O cérebro guarda o resumo" at={sceneStart("why")} size={84} hero="resumo" />
        <div style={{ height: 20 }} />
        <SummaryPanel />
      </SceneBox>
      <SceneBox name="name" top={520}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Cegueira à mudança" at={sceneStart("name") + 0.1} size={140} hero="mudança" />
      </SceneBox>
      <SceneBox name="cta" top={360}>
        <Big text="Você teria percebido?" at={sceneStart("cta")} size={104} />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Simons & Levin (1998), Psychonomic Bulletin & Review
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
