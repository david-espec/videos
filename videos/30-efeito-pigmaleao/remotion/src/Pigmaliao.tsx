import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const TEACHER: Look = { shirt: "#7A4A8C", pants: "#2A2630", hair: "#5A3A22", skin: "#E3B48E", h: 1.0 };
const SHIRTS = ["#4A6FA5", "#C8553D", "#3D8C6E", "#B58A3D", "#6B4F7A", "#3D7A8C"];
const HAIRS = ["#2B1D14", "#D9B36C", "#5A3A22", "#1F1A16", "#8A5A2B"];
const CHOSEN = new Set([1, 6, 8]);

const Kid: React.FC<{ x: number; y: number; i: number; chosen: number; dim: number; t: number }> = ({ x, y, i, chosen, dim, t }) => {
  const shirt = SHIRTS[i % SHIRTS.length];
  const bob = Math.sin(t * 2 + i) * 3;
  return (
    <g transform={`translate(${x},${y + bob})`} opacity={1 - dim * 0.6}>
      <rect x={-70} y={10} width={140} height={22} rx={6} fill="#6B4E34" />
      <rect x={-42} y={-70} width={84} height={80} rx={32} fill={shirt} />
      <circle cx={0} cy={-100} r={38} fill={i % 3 === 0 ? "#C99572" : i % 3 === 1 ? "#E8BE98" : "#8D5E3C"} />
      <path d="M-39 -104 a 39 39 0 0 1 78 0 q -38 -12 -78 0 z" fill={HAIRS[i % HAIRS.length]} />
      {chosen > 0 && (
        <g transform={`translate(0,${-175 - (1 - chosen) * 30}) scale(${chosen}) rotate(${t * 40})`}>
          <path d="M0 -32 L9 -11 L32 -10 L14 5 L20 28 L0 15 L-20 28 L-14 5 L-32 -10 L-9 -11 Z" fill={C.primary} style={{ filter: `drop-shadow(0 0 16px ${C.glow})` }} />
        </g>
      )}
    </g>
  );
};

const Classroom: React.FC<{ chosen: number; dim: number }> = ({ chosen, dim }) => {
  const { t } = useT();
  return (
    <svg width={820} height={508} viewBox="0 0 1000 620">
      {Array.from({ length: 9 }, (_, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const isC = CHOSEN.has(i);
        return <Kid key={i} x={190 + c * 310} y={200 + r * 190} i={i} t={t} chosen={isC ? chosen : 0} dim={isC ? 0 : dim} />;
      })}
    </svg>
  );
};

const Gauge: React.FC<{ v: number }> = ({ v }) => {
  const a = -90 + v * 180;
  return (
    <svg width={420} height={250} viewBox="-210 -210 420 250">
      <path d="M-180 0 A 180 180 0 0 1 180 0" stroke="rgba(255,255,255,0.12)" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M-180 0 A 180 180 0 0 1 180 0" stroke={C.primary} strokeWidth={34} fill="none" strokeLinecap="round"
        strokeDasharray={`${Math.PI * 180 * v} 2000`} style={{ filter: `drop-shadow(0 0 20px ${C.glow})` }} />
      <g transform={`rotate(${a})`}><rect x={-6} y={-160} width={12} height={160} rx={6} fill={C.text} /></g>
      <circle r={20} fill={C.text} />
      <text x={0} y={-60} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={900} fontSize={60} fill={C.text}>QI</text>
    </svg>
  );
};

const NameList: React.FC<{ at: number; stamp: number }> = ({ at, stamp }) => {
  const names = ["Ana", "Bruno", "Carla"];
  const { t } = useT();
  return (
    <div style={{ position: "relative", width: 640, padding: "34px 44px", borderRadius: 12, background: "#F4E9DA", color: "#1F1A14",
      boxShadow: "0 40px 80px -20px rgba(0,0,0,0.7)", transform: "rotate(-2deg)" }}>
      <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 28, letterSpacing: "0.12em", opacity: 0.6 }}>VÃO DAR UM SALTO ESTE ANO</div>
      {names.map((n, i) => {
        const p = ramp(t, at + 0.3 + i * 0.35, at + 0.6 + i * 0.35, theme.ease.out);
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
            <svg width={44} height={44} viewBox="-22 -22 44 44"><path d="M0 -20 L6 -7 L20 -6 L9 3 L12 18 L0 9 L-12 18 L-9 3 L-20 -6 L-6 -7 Z" fill={C.primary} /></svg>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 60 }}>{n}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", right: -20, top: 110, padding: "10px 24px", border: "6px solid #C0392B", color: "#C0392B", borderRadius: 14,
        fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 60, background: "rgba(244,233,218,0.92)",
        opacity: stamp, transform: `rotate(-14deg) scale(${2.2 - 1.2 * stamp})` }}>SORTEADOS</div>
    </div>
  );
};

const GainBars: React.FC = () => {
  const { t } = useT();
  const r1 = segOf("result", 1);
  const rows = [
    { label: "Sorteados", v: 27, hero: true, at: r1.start + 0.2 },
    { label: "Outros alunos", v: 12, hero: false, at: r1.start + 0.6 },
  ];
  return (
    <div style={{ display: "flex", gap: 90, alignItems: "flex-end", height: 640 }}>
      {rows.map((r) => {
        const p = ramp(t, r.at, r.at + 1.4, theme.ease.out);
        return (
          <div key={r.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 100, color: r.hero ? C.primary : C.text,
              textShadow: r.hero ? `0 0 50px ${C.glow}` : "none", opacity: ramp(t, r.at, r.at + 0.3) }}>+{Math.round(r.v * p)}</div>
            <div style={{ width: 220, height: 420 * (r.v / 27) * p, borderRadius: "28px 28px 8px 8px", background: r.hero ? C.primary : "#8A8072",
              boxShadow: r.hero ? `0 0 50px ${C.glow}` : "none" }} />
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 46, color: r.hero ? C.primary : C.textDim }}>{r.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const Icon: React.FC<{ kind: "eye" | "clock" | "star" }> = ({ kind }) => (
  <svg width={120} height={120} viewBox="-60 -60 120 120">
    <circle r={56} fill="rgba(255,255,255,0.08)" />
    {kind === "eye" && <><path d="M-38 0 Q0 -34 38 0 Q0 34 -38 0 Z" fill="none" stroke={C.text} strokeWidth={7} /><circle r={11} fill={C.primary} /></>}
    {kind === "clock" && <><circle r={34} fill="none" stroke={C.text} strokeWidth={7} /><path d="M0 -20 V0 L14 10" stroke={C.primary} strokeWidth={7} fill="none" strokeLinecap="round" /></>}
    {kind === "star" && <path d="M0 -34 L10 -12 L34 -11 L15 4 L21 29 L0 16 L-21 29 L-15 4 L-34 -11 L-10 -12 Z" fill={C.primary} />}
  </svg>
);

export const Pigmaliao: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const gauge = interpolate(t, [0, 2.0], [0.25, 0.85], { ...clamp, easing: theme.ease.out }) + Math.sin(t * 5) * 0.015;
  const hookStars = ramp(t, 0.2, 1.0, theme.ease.out);
  const tw = sceneStart("twist");
  const stamp = useSpringAt(tw + 0.5, "bouncy");
  const why = segOf("why", 0);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={230}>
        <Pill at={-0.8}>EXPERIMENTO REAL</Pill>
        <Big text="Uma mentira mudou o QI delas" at={-0.9} size={104} hero="QI" />
        <Gauge v={gauge} />
        <Classroom chosen={hookStars} dim={hookStars} />
      </SceneBox>

      <SceneBox name="setup" top={240}>
        <Pill at={sceneStart("setup")}>CALIFÓRNIA · EUA · 1965</Pill>
        {t < segOf("setup", 1).start - 0.15 ? (
          <>
            <Big text="Um teste na escola" at={sceneStart("setup") + 0.1} size={96} />
            <Classroom chosen={0} dim={0} />
          </>
        ) : (
          <>
            <Big text="O aviso aos professores" at={segOf("setup", 1).start} size={88} hero="professores" />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 20 }}>
              <svg width={300} height={640} viewBox="-150 -600 300 640"><Human x={0} y={20} look={TEACHER} point={0.4} talk={Math.max(0, Math.sin(t * 11))} /></svg>
              <NameList at={segOf("setup", 1).start} stamp={0} />
            </div>
          </>
        )}
      </SceneBox>

      <SceneBox name="twist" top={260}>
        <Big text="Os nomes foram sorteados" at={tw} size={96} hero="sorteados" />
        <div style={{ marginTop: 30 }}><NameList at={tw - 1.5} stamp={stamp} /></div>
        <Big text="crianças comuns" at={tw + 1.9} size={72} color={C.textDim} />
      </SceneBox>

      <SceneBox name="result" top={250}>
        <Pill at={sceneStart("result")}>8 MESES DEPOIS · 1º ANO</Pill>
        <Big text="Pontos de QI ganhos" at={sceneStart("result") + 0.1} size={88} />
        <GainBars />
      </SceneBox>

      <SceneBox name="why" top={330}>
        <Big text="O que os professores faziam" at={why.start} size={84} />
        <div style={{ display: "flex", flexDirection: "column", gap: 30, marginTop: 30 }}>
          {([["eye", "mais atenção"], ["clock", "mais tempo"], ["star", "mais elogios"]] as const).map(([k, label], i) => {
            const p = useSpringAt(why.start + 1.2 + i * 0.75, "snappy");
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 30, opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
                <Icon kind={k} />
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 76, color: i === 2 ? C.primary : C.text }}>{label}</div>
              </div>
            );
          })}
        </div>
      </SceneBox>

      <SceneBox name="name" top={480}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Efeito Pigmaleão" at={sceneStart("name") + 0.1} size={150} hero="Pigmaleão" />
        <Big text="o que esperam de você vira realidade" at={sceneStart("name") + 1.6} size={56} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={360}>
        <Big text="Alguém já acreditou em você assim?" at={sceneStart("cta")} size={96} hero="você" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Rosenthal & Jacobson (1968), "Pygmalion in the Classroom"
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
