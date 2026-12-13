import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const STUDENT: Look = { shirt: "#2E3A59", pants: "#22252E", hair: "#2B1D14", skin: "#E8BE98", h: 1.0 };
const STUDENT2: Look = { shirt: "#5B4A7A", pants: "#2A2630", hair: "#8A5A2B", skin: "#D7A882", h: 0.96 };
const FLOOR = 1300, MANX = 640;

// slumped man sitting against the wall, head down
const Slumped: React.FC<{ t: number; groan: number }> = ({ t, groan }) => {
  const breathe = Math.sin(t * 2.2) * 3;
  return (
    <g transform={`translate(${MANX},${FLOOR})`}>
      <ellipse cx={30} cy={6} rx={170} ry={18} fill="rgba(0,0,0,0.35)" />
      {/* legs stretched on the ground */}
      <rect x={-10} y={-36} width={210} height={34} rx={17} fill="#4A4438" />
      <rect x={-10} y={-70} width={190} height={34} rx={17} fill="#555045" />
      {/* torso leaning on wall */}
      <g transform={`rotate(-12 0 -40) translate(0,${breathe})`}>
        <rect x={-70} y={-250} width={110} height={220} rx={44} fill="#6B5E4E" />
        <circle cx={-6} cy={-262} r={44} fill="#C99572" transform="rotate(25 -6 -262)" />
        <path d="M-50 -270 a 44 44 0 0 1 80 -20 q -40 -10 -80 20 z" fill="#3A2A1E" />
      </g>
      {/* groan marks */}
      <g opacity={groan}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${70 + i * 26} ${-300 - i * 18} q 14 -14 0 -28`} stroke={C.accent} strokeWidth={6} fill="none" strokeLinecap="round"
            opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 4 - i))} />
        ))}
      </g>
    </g>
  );
};

const Alley: React.FC = () => (
  <g>
    <rect x={0} y={520} width={1080} height={FLOOR - 520} fill="#2a1f1a" />
    {Array.from({ length: 16 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => (
        <rect key={`${r}-${c}`} x={(r % 2) * 70 - 70 + c * 150} y={540 + r * 48} width={140} height={40} rx={4} fill={(r * 7 + c * 3) % 5 === 0 ? "#3a2820" : "#33241d"} />
      )),
    )}
    {/* doorway behind the man */}
    <rect x={MANX - 150} y={820} width={200} height={FLOOR - 820} fill="#140f0c" />
    <rect x={MANX - 162} y={808} width={224} height={16} fill="#4a3a30" />
    {/* lamp */}
    <rect x={150} y={600} width={14} height={FLOOR - 600} fill="#1a1512" />
    <circle cx={157} cy={600} r={26} fill="#F6D58A" />
    <rect x={0} y={FLOOR} width={1080} height={500} fill="#181410" />
    <rect x={0} y={FLOOR} width={1080} height={22} fill="#2b241c" />
  </g>
);

// walker crossing left -> right between [a,b]; optional hop over the man's legs
const walkerX = (t: number, a: number, b: number) => interpolate(t, [a, b], [-160, 1240], clamp);

const Stage: React.FC<{ t: number }> = ({ t }) => {
  const groan = ramp(t, sceneStart("man"), sceneStart("man") + 0.6);
  const showMan = t >= sceneStart("man") - 0.2 || t < sceneStart("setup");
  // hook: a hurried student passes the man
  const hookX = walkerX(t, 0.0, 5.6);
  const m0 = segOf("man", 0), m1 = segOf("man", 1);
  const calmX = walkerX(t, m0.start + 0.6, m0.start + 6.0);
  const runX = walkerX(t, m1.start + 0.4, m1.start + 2.6);
  const ov = sceneStart("over");
  const hopX = walkerX(t, ov + 0.3, ov + 3.2);
  const hop = (x: number) => -Math.max(0, Math.cos(((x - (MANX + 110)) / 160) * Math.PI / 2)) * 90 * (Math.abs(x - (MANX + 110)) < 160 ? 1 : 0);
  const walkers: { x: number; look: Look; speed: number; y: number }[] = [];
  if (t < sceneStart("setup")) walkers.push({ x: hookX, look: STUDENT, speed: 14, y: FLOOR + 60 });
  if (t > m0.start && t < m1.start + 0.2) walkers.push({ x: calmX, look: STUDENT2, speed: 9, y: FLOOR + 60 });
  if (t > m1.start && t < sceneStart("result")) walkers.push({ x: runX, look: STUDENT, speed: 20, y: FLOOR + 60 });
  if (t > ov && t < sceneStart("lesson")) walkers.push({ x: hopX, look: STUDENT, speed: 18, y: FLOOR + 10 + hop(hopX) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Alley />
      {showMan && <Slumped t={t} groan={groan || (t < sceneStart("setup") ? 1 : 0)} />}
      {walkers.map((w, i) => (
        <g key={i}>
          <Human x={w.x} y={w.y} look={w.look} dir={1} walk={t * w.speed} />
          {/* paper with the sermon */}
          <rect x={w.x + 40} y={w.y - 330} width={44} height={56} rx={4} fill="#F4E9DA" transform={`rotate(-12 ${w.x + 60} ${w.y - 300})`} />
        </g>
      ))}
    </svg>
  );
};

const SermonCard: React.FC<{ at: number }> = ({ at }) => {
  const p = useSpringAt(at);
  const { frame } = useT();
  return (
    <div style={{ width: 600, padding: "36px 44px", borderRadius: 10, background: "#F4E9DA", color: "#1F1A14", fontFamily: theme.fonts.body,
      opacity: p, transform: `translateY(${(1 - p) * 70}px) rotate(${-3 + Math.sin(frame / 30) * 0.6}deg)`, boxShadow: "0 40px 80px -20px rgba(0,0,0,0.7)" }}>
      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "0.14em", opacity: 0.55 }}>SERMÃO · TEMA</div>
      <div style={{ fontFamily: theme.fonts.display, fontSize: 70, fontWeight: 800, lineHeight: 1.05, marginTop: 8 }}>O bom samaritano</div>
      {[0, 1, 2].map((i) => <div key={i} style={{ height: 12, borderRadius: 6, background: "#1F1A1422", marginTop: 22, width: `${90 - i * 18}%` }} />)}
    </div>
  );
};

const Bars: React.FC = () => {
  const r0 = segOf("result", 0), r1 = segOf("result", 1);
  const { t } = useT();
  const rows = [
    { label: "Sem pressa", v: 63, at: r0.start + 0.2, hero: false },
    { label: "Pressa média", v: 45, at: r0.start + 1.6, hero: false },
    { label: "Muita pressa", v: 10, at: r1.start + 0.1, hero: true },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40, width: 880 }}>
      {rows.map((r) => {
        const p = ramp(t, r.at, r.at + 1.1, theme.ease.out);
        const o = ramp(t, r.at - 0.2, r.at + 0.2);
        return (
          <div key={r.label} style={{ opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 52,
              color: r.hero ? C.primary : C.text }}>
              <span>{r.label}</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{Math.round(r.v * p)}%</span>
            </div>
            <div style={{ height: 44, borderRadius: 22, background: "rgba(255,255,255,0.08)", marginTop: 12, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${r.v * p}%`, borderRadius: 22, background: r.hero ? C.primary : "#8A8072",
                boxShadow: r.hero ? `0 0 40px ${C.glow}` : "none" }} />
            </div>
          </div>
        );
      })}
      <div style={{ fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 32, color: C.textDim, textAlign: "center", opacity: ramp(t, r0.start, r0.start + 0.5) }}>
        pararam pra ajudar
      </div>
    </div>
  );
};

export const Samaritano: React.FC = () => {
  const { t } = useT();
  const panel = Math.max(
    ramp(t, sceneStart("result") - 0.3, sceneStart("result") + 0.2) * (1 - ramp(t, sceneStart("over") - 0.3, sceneStart("over") + 0.1)),
    ramp(t, sceneStart("lesson") - 0.3, sceneStart("lesson") + 0.2),
  );
  const setupPanel = ramp(t, sceneStart("setup") - 0.2, sceneStart("setup") + 0.3) * (1 - ramp(t, sceneStart("man") - 0.3, sceneStart("man")));
  const dim = Math.max(panel, setupPanel * 0.8);
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const push = interpolate(t, [0, 6], [1.1, 1.0], { ...clamp, easing: theme.ease.out });
  const late = useSpringAt(segOf("man", 1).start + 0.1, "bouncy");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 66%", opacity: 1 - dim * 0.75, filter: dim ? `blur(${dim * 16}px)` : undefined }}>
        <Stage t={t} />
      </AbsoluteFill>

      <SceneBox name="hook" top={250}>
        <Pill at={-0.4}>EXPERIMENTO REAL</Pill>
        <Big text="Você pararia pra ajudar?" at={-0.45} size={112} hero="ajudar?" />
      </SceneBox>
      <SceneBox name="setup" top={300}>
        <Pill at={sceneStart("setup")}>PRINCETON · EUA · 1973</Pill>
        <Big text="Estudantes de teologia" at={sceneStart("setup") + 0.1} size={92} />
        <div style={{ height: 30 }} />
        <SermonCard at={segOf("setup", 1).start - 0.2} />
      </SceneBox>
      <SceneBox name="man" top={260}>
        <Big text="Um homem caído no caminho" at={sceneStart("man")} size={92} hero="caído" />
        {t > segOf("man", 1).start - 0.1 && (
          <div style={{ marginTop: 20, padding: "14px 34px", border: "6px solid #E5533D", color: "#E5533D", borderRadius: 16, fontFamily: theme.fonts.display,
            fontWeight: 900, fontSize: 80, letterSpacing: "0.04em", transform: `rotate(-6deg) scale(${2 - late})`, opacity: late, background: "rgba(0,0,0,0.35)" }}>ATRASADO!</div>
        )}
      </SceneBox>
      <SceneBox name="result" top={330}>
        <Big text="Quantos pararam?" at={sceneStart("result") - 0.1} size={96} />
        <div style={{ height: 40 }} />
        <Bars />
      </SceneBox>
      <SceneBox name="over" top={260}>
        <Big text="Passaram por cima" at={sceneStart("over")} size={100} hero="cima" />
        <Big text="indo falar sobre ajudar o próximo" at={sceneStart("over") + 2.0} size={60} color={C.textDim} />
      </SceneBox>
      <SceneBox name="lesson" top={560}>
        <Big text="Não foi falta de bondade." at={sceneStart("lesson")} size={96} />
        <div style={{ height: 30 }} />
        <Counter to={1} at={sceneStart("lesson") + 1.3} dur={0.01} fmt={() => "Foi pressa."} size={150} color={C.primary} glow />
      </SceneBox>
      <SceneBox name="cta" top={380}>
        <Big text="E você, com pressa, pararia?" at={sceneStart("cta")} size={100} hero="pararia?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4), textAlign: "center" }}>
          Fonte: Darley & Batson (1973), Journal of Personality and Social Psychology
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
