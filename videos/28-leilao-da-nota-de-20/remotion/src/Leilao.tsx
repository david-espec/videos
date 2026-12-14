import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const PROF: Look = { shirt: "#3B4A63", pants: "#23262E", hair: "#9A9A9A", skin: "#E3B48E", h: 1.02 };
const P1: Look = { shirt: "#C8553D", pants: "#2F4A6B", hair: "#2B1D14", skin: "#E8BE98", h: 1.0 };
const P2: Look = { shirt: "#3D8C6E", pants: "#9C8A6A", hair: "#D9B36C", skin: "#F0C9A6", h: 0.97 };

const Bill: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 560, style }) => {
  const h = w * 0.43;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.03, position: "relative", boxSizing: "border-box",
      background: "linear-gradient(135deg, #9DBF8E 0%, #7FA46F 50%, #5E8752 100%)", border: `${w * 0.012}px solid #3F6136`,
      boxShadow: "0 30px 60px -20px rgba(0,0,0,0.7)", ...style }}>
      <div style={{ position: "absolute", inset: w * 0.03, border: `${w * 0.006}px solid #3F613699`, borderRadius: w * 0.02 }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: h * 0.62, height: h * 0.62, borderRadius: "50%", transform: "translate(-50%,-50%)",
        background: "radial-gradient(circle at 50% 40%, #CFE0C4, #7FA46F)", border: `${w * 0.008}px solid #3F6136` }} />
      {[{ l: "6%", t: "8%" }, { r: "6%", t: "8%" }, { l: "6%", b: "8%" }, { r: "6%", b: "8%" }].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.l, right: p.r, top: p.t, bottom: p.b, fontFamily: theme.fonts.display, fontWeight: 900,
          fontSize: h * 0.26, color: "#2E4A27", lineHeight: 1 }}>20</div>
      ))}
    </div>
  );
};

const Paddle: React.FC<{ x: number; y: number; n: string; p: number; hero?: boolean }> = ({ x, y, n, p, hero }) => (
  <g transform={`translate(${x},${y - p * 60}) scale(${0.6 + 0.4 * p})`} opacity={p}>
    <rect x={-7} y={0} width={14} height={200} rx={7} fill="#5a4636" />
    <circle cx={0} cy={-10} r={62} fill={hero ? C.primary : "#F4E9DA"} stroke="#1F1A14" strokeWidth={6} />
    <text x={0} y={14} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={900} fontSize={64} fill="#1F1A14">{n}</text>
  </g>
);

const Classroom: React.FC<{ t: number }> = ({ t }) => {
  const b = sceneStart("bids");
  const seq = ["1", "2", "5", "8", "12", "15", "18", "19"];
  const seats = [[160, 1500], [400, 1530], [640, 1500], [880, 1530], [280, 1650], [520, 1680], [760, 1650], [960, 1690]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {/* board */}
      <rect x={90} y={560} width={900} height={420} rx={14} fill="#1E2A24" stroke="#4a3a2a" strokeWidth={14} />
      <text x={280} y={720} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={800} fontSize={60} fill="#E8EFE6" opacity={0.85}>LEILÃO</text>
      <text x={280} y={800} textAnchor="middle" fontFamily={theme.fonts.body} fontWeight={500} fontSize={36} fill="#E8EFE6" opacity={0.6}>1º leva · 2º paga</text>
      <rect x={0} y={1180} width={1080} height={740} fill="#1a1510" />
      {/* professor */}
      <Human x={540} y={1250} look={PROF} talk={Math.max(0, Math.sin(t * 11))} point={0.95} />
      {/* bill in raised hand */}
      <g transform={`translate(600,${700 + Math.sin(t * 2) * 6}) rotate(-8)`}>
        <rect x={0} y={0} width={180} height={78} rx={6} fill="#86AA76" stroke="#3F6136" strokeWidth={4} />
        <text x={90} y={56} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={900} fontSize={50} fill="#2E4A27">20</text>
      </g>
      {/* desk */}
      <rect x={360} y={1150} width={360} height={130} rx={10} fill="#5a4636" />
      {/* students (backs of heads) */}
      {seats.map(([x, y], i) => {
        const p = ramp(t, b + 0.2 + i * 0.38, b + 0.45 + i * 0.38, theme.ease.out) * (1 - ramp(t, sceneStart("trap") - 0.2, sceneStart("trap")));
        return (
          <g key={i}>
            {p > 0 && <Paddle x={x + 40} y={y - 250} n={seq[i]} p={p} hero={i === seats.length - 1} />}
            <circle cx={x} cy={y} r={58} fill={i % 3 === 0 ? "#3A2A1E" : i % 3 === 1 ? "#6B4A2E" : "#1F1A16"} />
            <rect x={x - 80} y={y + 40} width={160} height={140} rx={60} fill={["#4A5568", "#6B4F7A", "#3D6B5A", "#7A5A3D"][i % 4]} />
          </g>
        );
      })}
    </svg>
  );
};

const RuleCards: React.FC = () => {
  const r0 = segOf("rule", 0), r1 = segOf("rule", 1);
  const a = useSpringAt(r0.start), b = useSpringAt(r1.start, "bouncy");
  const card = (p: number, rank: string, txt: string, good: boolean) => (
    <div style={{ width: 860, padding: "34px 40px", borderRadius: 30, display: "flex", alignItems: "center", gap: 34,
      background: good ? "rgba(255,255,255,0.07)" : "rgba(229,83,61,0.14)", border: `3px solid ${good ? "rgba(255,255,255,0.15)" : "#E5533D"}`,
      opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})` }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 96, color: good ? C.text : "#E5533D", width: 140 }}>{rank}</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 54, lineHeight: 1.1, color: C.text }}>{txt}</div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
      {card(a, "1º", "maior lance: leva a nota", true)}
      {card(b, "2º", "paga o lance e não leva nada", false)}
    </div>
  );
};

const FaceOff: React.FC = () => {
  const { t } = useT();
  const s0 = segOf("trap", 0).start;
  const steps = [
    { at: s0 - 0.1, a: 19, b: 20 },
    { at: s0 + 3.2, a: 21, b: 20 },
    { at: segOf("trap", 1).start - 0.1, a: 21, b: 22 },
    { at: segOf("trap", 1).start + 0.7, a: 23, b: 22 },
    { at: segOf("trap", 1).start + 1.3, a: 23, b: 24 },
  ];
  const cur = [...steps].reverse().find((s) => t >= s.at) ?? steps[0];
  const loss = t < s0 + 3.2 ? "se parar, perde US$ 19" : "se ganhar, perde só US$ 1";
  const pop = useSpringAt(cur.at, "bouncy");
  const side = (look: Look, n: number, lead: boolean) => (
    <div style={{ width: 440, height: 760, position: "relative" }}>
      <svg width={440} height={760}>
        <Human x={220} y={740} s={1.0} look={look} point={1} talk={0} />
        <g transform={`translate(${270},${150})`}>
          <rect x={-7} y={0} width={14} height={130} rx={7} fill="#5a4636" />
          <circle cx={0} cy={-20} r={92} fill={lead ? C.primary : "#F4E9DA"} stroke="#1F1A14" strokeWidth={7}
            transform={lead ? `scale(${0.85 + 0.15 * pop})` : undefined} />
          <text x={0} y={12} textAnchor="middle" fontFamily={theme.fonts.display} fontWeight={900} fontSize={90} fill="#1F1A14">{n}</text>
        </g>
      </svg>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
        {side(P1, cur.a, cur.a > cur.b)}
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 70, color: C.textDim, marginBottom: 380 }}>VS</div>
        {side(P2, cur.b, cur.b > cur.a)}
      </div>
      <div style={{ marginTop: -40, padding: "14px 30px", borderRadius: 20, background: "rgba(0,0,0,0.45)", fontFamily: theme.fonts.display, fontWeight: 800,
        fontSize: 48, color: C.text, opacity: ramp(t, s0 + 0.8, s0 + 1.2) }}>{loss}</div>
    </div>
  );
};

export const Leilao: React.FC = () => {
  const { t } = useT();
  const room = ramp(t, sceneStart("setup") - 0.3, sceneStart("setup") + 0.2) * (1 - ramp(t, sceneStart("rule") - 0.3, sceneStart("rule")))
    + ramp(t, sceneStart("bids") - 0.3, sceneStart("bids") + 0.2) * (1 - ramp(t, sceneStart("trap") - 0.3, sceneStart("trap")));
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const hookBill = useSpringAt(-0.4, "smooth");
  const hookExit = ramp(t, sceneStart("setup") - 0.35, sceneStart("setup"), theme.ease.in);
  const tick = Math.floor(interpolate(t, [0.3, 2.3], [20, 200], { ...clamp, easing: theme.ease.out }));
  const recBill = useSpringAt(segOf("record", 1).start + 0.1, "bouncy");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />
      <AbsoluteFill style={{ opacity: room, transform: `scale(${1.06 - room * 0.06})` }}>
        <Classroom t={t} />
      </AbsoluteFill>

      {/* hook: bill + price climbing */}
      {t < sceneStart("setup") + 0.1 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - hookExit, transform: `translateY(${-hookExit * 40}px)` }}>
          <div style={{ marginTop: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
            <Bill w={600} style={{ transform: `rotate(${-6 + Math.sin(t * 1.8) * 3}deg) scale(${0.85 + 0.15 * hookBill})`, opacity: Math.min(1, hookBill * 1.5) }} />
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 150, color: C.primary, textShadow: `0 0 60px ${C.glow}`, fontVariantNumeric: "tabular-nums" }}>
              US$ {tick}
            </div>
          </div>
        </AbsoluteFill>
      )}
      <SceneBox name="hook" top={250}>
        <Pill at={-0.4}>LEILÃO REAL</Pill>
        <Big text="Você pagaria 200 por 20?" at={-0.45} size={112} hero="200" />
      </SceneBox>
      <SceneBox name="setup" top={250}>
        <Pill at={sceneStart("setup")}>AULA DE NEGOCIAÇÃO</Pill>
        <Big text="Uma nota de 20 vai a leilão" at={sceneStart("setup") + 0.1} size={88} hero="leilão" />
      </SceneBox>
      <SceneBox name="rule" top={330}>
        <Pill at={sceneStart("rule")} color={C.primary}>A REGRA</Pill>
        <div style={{ height: 20 }} />
        <RuleCards />
      </SceneBox>
      <SceneBox name="bids" top={250}>
        <Counter to={19} at={sceneStart("bids") + 0.2} dur={3.0} fmt={(v) => `US$ ${Math.round(v)}`} size={150} />
        <Big text="os lances sobem" at={sceneStart("bids") + 0.3} size={60} color={C.textDim} />
      </SceneBox>
      <SceneBox name="trap" top={300}><FaceOff /></SceneBox>
      <SceneBox name="record" top={300}>
        <Pill at={sceneStart("record")}>O RESULTADO</Pill>
        {t < segOf("record", 1).start - 0.2 && (
          <>
            <Counter to={180} at={sceneStart("record") + 0.1} dur={1.6} fmt={(v) => `+${Math.round(v)}`} size={220} />
            <Big text="leilões" at={sceneStart("record") + 0.3} size={80} color={C.textDim} />
            <Big text="e nunca perdeu dinheiro" at={sceneStart("record") + 2.2} size={72} hero="nunca" />
          </>
        )}
        {t > segOf("record", 1).start - 0.2 && (
          <>
            <Big text="O recorde" at={segOf("record", 1).start} size={80} color={C.textDim} />
            <Counter to={204} at={segOf("record", 1).start + 0.2} dur={1.8} fmt={(v) => `US$ ${Math.round(v)}`} size={200} color={C.primary} glow />
            <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: recBill, transform: `scale(${0.8 + 0.2 * recBill})` }}>
              <Big text="por" at={segOf("record", 1).start + 0.6} size={70} />
              <Bill w={300} />
            </div>
          </>
        )}
      </SceneBox>
      <SceneBox name="name" top={500}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Escalada de compromisso" at={sceneStart("name") + 0.1} size={124} hero="compromisso" />
      </SceneBox>
      <SceneBox name="cta" top={360}>
        <Big text="Você pararia antes dos 20?" at={sceneStart("cta")} size={100} hero="20?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Max Bazerman (Harvard), "Negotiating Rationally" (1992)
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
