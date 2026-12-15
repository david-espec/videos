import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const RES: Look = { shirt: "#3B4A63", pants: "#23262E", hair: "#2B1D14", skin: "#E3B48E", h: 1.0 };

// house with optional sticker on window and billboard on lawn
const House: React.FC<{ sticker: number; board: number; t: number; knock?: boolean; wall?: string }> = ({ sticker, board, t, knock, wall = "#C9A27A" }) => (
  <svg width={900} height={760} viewBox="0 0 900 760">
    <rect x={0} y={600} width={900} height={160} fill="#2E4A2A" />
    <polygon points="160,260 450,70 740,260" fill="#7A3B2E" />
    <rect x={190} y={260} width={520} height={340} fill={wall} />
    <rect x={250} y={320} width={150} height={120} rx={8} fill="#BFD9E8" stroke="#5A4030" strokeWidth={10} />
    <line x1={325} y1={320} x2={325} y2={440} stroke="#5A4030" strokeWidth={6} />
    <rect x={500} y={380} width={120} height={220} rx={8} fill="#5A3A22" />
    <circle cx={600} cy={490} r={8} fill="#E8C46A" />
    {/* sticker in window */}
    {sticker > 0 && (
      <g transform={`translate(360,400) scale(${sticker})`}>
        <rect x={-26} y={-14} width={52} height={28} rx={4} fill="#F6E27A" stroke="#3A2A14" strokeWidth={2} />
      </g>
    )}
    {knock && <Human x={700} y={600} s={0.55} look={RES} dir={-1} point={Math.max(0, Math.sin(t * 9)) * 0.6 + 0.3} />}
    {/* billboard */}
    {board > 0 && (
      <g transform={`translate(450,${700 + (1 - board) * 400})`} opacity={Math.min(1, board * 1.3)}>
        <rect x={-30} y={-120} width={22} height={140} fill="#4A3524" />
        <rect x={8} y={-120} width={22} height={140} fill="#4A3524" />
        <g transform={`rotate(${-3 + Math.sin(t * 2) * 1.2})`}>
          <rect x={-420} y={-520} width={840} height={420} fill="#E9E1CF" stroke="#2A2A2A" strokeWidth={12} />
          <text x={0} y={-345} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={110} fill="#2A2A2A" transform="rotate(2)">DIRIJA COM</text>
          <text x={0} y={-200} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={120} fill="#B03A2E" transform="rotate(-2)">CUIDADO</text>
        </g>
      </g>
    )}
  </svg>
);

const Mark: React.FC<{ ok: boolean; p: number }> = ({ ok, p }) => (
  <svg width={70} height={70} viewBox="-35 -35 70 70" style={{ opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
    <circle r={32} fill={ok ? C.primary : "rgba(255,255,255,0.08)"} />
    {ok ? <path d="M-14 0 L-4 11 L15 -10" stroke="#1F1A14" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#8A8072" strokeWidth={7} strokeLinecap="round" />}
  </svg>
);

const People: React.FC<{ at: number; pct: number }> = ({ at, pct }) => {
  const { t } = useT();
  const yes = Math.round(pct / 10);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, width: 840, justifyContent: "center" }}>
      {Array.from({ length: 10 }, (_, i) => <Mark key={i} ok={i < yes} p={ramp(t, at + i * 0.06, at + 0.3 + i * 0.06, theme.ease.out)} />)}
    </div>
  );
};

export const PeNaPorta: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const a0 = segOf("ask", 0), a1 = segOf("ask", 1);
  const tw0 = segOf("twist", 0), tw1 = segOf("twist", 1);
  const res = sceneStart("result");
  // hook loop: sticker grows into billboard
  const hookGrow = interpolate(t, [0, 1.6, 3.2], [0.35, 1, 1], { ...clamp, easing: theme.ease.inOut });
  const boardIn = ramp(t, a0.start + 0.6, a0.start + 1.6, theme.ease.out);
  const stickerIn = useSpringAt(tw1.start + 0.2, "bouncy");
  const yesStamp = useSpringAt(tw1.start + 2.4, "bouncy");
  const board2 = ramp(t, res + 0.1, res + 1.0, theme.ease.out);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={230}>
        <Pill at={-0.9}>PSICOLOGIA DA PERSUASÃO</Pill>
        <Big text="Um pequeno sim muda tudo" at={-0.9} size={110} hero="sim" />
        <div style={{ position: "relative", width: 900, height: 700, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 20 }}>
          <div style={{ transform: `scale(${hookGrow}) rotate(${-4 + Math.sin(t * 2) * 2}deg)`, padding: "40px 60px", background: "#E9E1CF",
            border: "10px solid #2A2A2A", fontFamily: "Inter", fontWeight: 700, fontSize: 96, color: "#B03A2E", textAlign: "center", lineHeight: 1.05,
            boxShadow: "0 40px 80px -20px rgba(0,0,0,0.7)" }}>DIRIJA COM<br />CUIDADO</div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={240}>
        <Pill at={sceneStart("setup")}>CALIFÓRNIA · EUA · 1966</Pill>
        <Big text="De porta em porta" at={sceneStart("setup") + 0.1} size={100} hero="porta" />
        <House sticker={0} board={0} t={t} knock />
      </SceneBox>

      <SceneBox name="ask" top={230}>
        {t < a1.start - 0.15 ? (
          <>
            <Big text="O pedido: uma placa enorme" at={a0.start} size={92} hero="enorme" />
            <House sticker={0} board={boardIn} t={t} />
          </>
        ) : (
          <>
            <Pill at={a1.start}>GRUPO 1 · SÓ O PEDIDO GRANDE</Pill>
            <Counter to={17} at={a1.start + 0.6} dur={1.3} fmt={(v) => `${Math.round(v)}%`} size={230} />
            <Big text="aceitaram" at={a1.start + 0.8} size={80} color={C.textDim} />
            <div style={{ height: 30 }} />
            <People at={a1.start + 0.9} pct={17} />
          </>
        )}
      </SceneBox>

      <SceneBox name="twist" top={230}>
        <Pill at={tw0.start} color={C.primary}>GRUPO 2 · DUAS SEMANAS ANTES</Pill>
        <Big text="Um pedido minúsculo" at={tw0.start + 0.1} size={96} hero="minúsculo" />
        <div style={{ position: "relative" }}>
          <House sticker={stickerIn * 1.8} board={0} t={t} />
          <div style={{ position: "absolute", left: 210, top: 640, padding: "12px 22px", borderRadius: 14, background: "rgba(0,0,0,0.6)",
            fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 44, color: C.text, opacity: stickerIn }}>adesivo de ~7 cm</div>
          <div style={{ position: "absolute", right: 60, top: 120, padding: "12px 34px", borderRadius: 18, background: C.primary, color: "#1F1A14",
            fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 80, opacity: yesStamp, transform: `rotate(8deg) scale(${1.8 - 0.8 * yesStamp})`,
            boxShadow: `0 0 50px ${C.glow}` }}>SIM ✓</div>
        </div>
      </SceneBox>

      <SceneBox name="result" top={230}>
        <Pill at={res}>DEPOIS · A MESMA PLACA GIGANTE</Pill>
        {t < res + 1.6 ? (
          <House sticker={1.8} board={board2} t={t} />
        ) : (
          <>
            <Counter to={76} at={res + 1.6} dur={1.4} fmt={(v) => `${Math.round(v)}%`} size={250} color={C.primary} glow />
            <Big text="aceitaram" at={res + 1.8} size={80} color={C.textDim} />
            <div style={{ height: 30 }} />
            <People at={res + 1.9} pct={76} />
            <div style={{ marginTop: 26, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 48, color: C.textDim, opacity: ramp(t, res + 2.6, res + 3.0) }}>
              contra 17% sem o adesivo
            </div>
          </>
        )}
      </SceneBox>

      <SceneBox name="why" top={300}>
        <Big text="Depois do primeiro sim…" at={sceneStart("why")} size={92} />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30, marginTop: 30 }}>
          <svg width={320} height={620} viewBox="-160 -600 320 620"><Human x={0} y={10} look={{ shirt: "#6B4F7A", pants: "#2A2630", hair: "#5A3A22", skin: "#E8BE98", h: 1 }} /></svg>
          {(() => {
            const p = useSpringAt(sceneStart("why") + 1.6, "bouncy");
            return (
              <div style={{ marginBottom: 300, padding: "22px 34px", borderRadius: 24, background: C.primary, color: "#1F1A14", fontFamily: theme.fonts.display,
                fontWeight: 900, fontSize: 60, lineHeight: 1.05, opacity: p, transform: `scale(${0.6 + 0.4 * p}) rotate(-4deg)`, boxShadow: `0 0 50px ${C.glow}` }}>
                “sou alguém<br />que ajuda”
              </div>
            );
          })()}
        </div>
      </SceneBox>

      <SceneBox name="name" top={480}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Técnica do pé na porta" at={sceneStart("name") + 0.1} size={136} hero="porta" />
      </SceneBox>

      <SceneBox name="cta" top={380}>
        <Big text="Você já caiu nessa?" at={sceneStart("cta")} size={110} hero="nessa?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Freedman & Fraser (1966), Journal of Personality and Social Psychology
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
