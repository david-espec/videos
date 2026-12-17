import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const RED = "#E5533D";
const GREEN = "#5DBB7A";
const MATES: Look[] = [
  { shirt: "#6A7FA0", pants: "#2A2E36", hair: "#3A2A1E", skin: "#E3B48E", h: 0.95 },
  { shirt: "#A0606A", pants: "#2A2E36", hair: "#C9A15A", skin: "#F0C9A4", h: 0.9 },
  { shirt: "#5E8A6A", pants: "#2A2E36", hair: "#1E1410", skin: "#B07A52", h: 1.0 },
];

const Bag: React.FC<{ x: number; y: number; s?: number; walk?: number }> = ({ x, y, s = 1, walk = 0 }) => {
  const sw = Math.sin(walk) * 14;
  const bob = Math.abs(Math.sin(walk)) * -8;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={14} fill="rgba(0,0,0,0.45)" />
      <rect x={-34 - sw} y={-30} width={26} height={30} rx={8} fill="#E3B48E" />
      <rect x={8 + sw} y={-30} width={26} height={30} rx={8} fill="#E3B48E" />
      <path d={`M-80 ${-24 + bob} C -100 -200 -70 -460 -10 ${-520 + bob} C 10 ${-540 + bob} 30 ${-520 + bob} 40 ${-500 + bob} C 90 -440 110 -200 80 ${-24 + bob} Q 0 ${-6 + bob} -80 ${-24 + bob} z`} fill="#111114" stroke="#2A2A30" strokeWidth={4} />
      <path d={`M-10 ${-520 + bob} c 10 -24 30 -30 44 -20`} stroke="#2A2A30" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M-40 ${-400 + bob} q 10 120 -6 300`} stroke="#fff" strokeOpacity={0.07} strokeWidth={16} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Meter: React.FC<{ v: number; p: number }> = ({ v, p }) => {
  const labels = [{ l: "😠 RAIVA", c: RED }, { l: "🤔 CURIOSIDADE", c: C.primary }, { l: "🤝 AMIZADE", c: GREEN }];
  return (
    <div style={{ width: 900, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ position: "relative", height: 40, borderRadius: 20, background: `linear-gradient(90deg, ${RED}, ${C.primary}, ${GREEN})` }}>
        <div style={{ position: "absolute", left: `${v * 100}%`, top: -22, width: 26, height: 84, marginLeft: -13, borderRadius: 13, background: "#fff",
          boxShadow: "0 0 30px rgba(255,255,255,0.7)" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30 }}>
        {labels.map((x, i) => {
          const on = 1 - Math.min(1, Math.abs(v - i / 2) * 3);
          return <div key={x.l} style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 40, color: x.c, opacity: 0.35 + 0.65 * Math.max(0, on),
            transform: `scale(${1 + 0.15 * Math.max(0, on)})` }}>{x.l}</div>;
        })}
      </div>
    </div>
  );
};

const Class: React.FC<{ mood: number; p: number }> = ({ mood, p }) => {
  const { t } = useT();
  return (
    <svg width={1000} height={720} style={{ opacity: p }}>
      <Bag x={500} y={690} s={1.05} walk={0} />
      {[{ x: 150, d: 1 }, { x: 290, d: 1 }, { x: 850, d: -1 }].map((m, i) => (
        <Human key={i} x={m.x} y={700} s={1.05} look={MATES[i]} dir={m.d} point={mood < 0.3 ? 0.9 : mood > 0.8 ? 0.4 + 0.2 * Math.sin(t * 4 + i) : 0} talk={Math.max(0, Math.sin(t * 8 + i))} />
      ))}
    </svg>
  );
};

export const Saco: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const walkX = interpolate(t, [-0.5, 2.6], [-100, 540], { ...clamp, easing: theme.ease.out });
  const days = ["SEG", "TER", "QUA", "QUI", "SEX"];
  const h1 = segOf("hook", 1).start;
  const dayIdx = Math.floor(Math.max(0, t - h1) * 6);
  const dayP = useSpringAt(h1 - 0.1, "bouncy");
  const su = sceneStart("setup"), su1 = segOf("setup", 1).start;
  const q = useSpringAt(su + 0.4, "bouncy");
  const spot = ramp(t, su1 - 0.1, su1 + 0.5);
  const ha = sceneStart("hate");
  const clsP = useSpringAt(ha);
  const mood = interpolate(t, [segOf("hate", 1).start, segOf("hate", 1).start + 1.6, sceneStart("twist") + 0.2, sceneStart("twist") + 1.6], [0, 0.5, 0.5, 1], clamp);
  const tw1 = segOf("twist", 1).start;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={210}>
        <Pill at={-0.9}>HISTÓRIA REAL</Pill>
        <Big text="O aluno do saco preto" at={-0.9} size={110} hero="preto" />
        <div style={{ position: "relative", width: 1080, height: 820 }}>
          <svg width={1080} height={820}><Bag x={walkX} y={780} s={1.15} walk={t < 2.6 ? t * 9 : 0} /></svg>
          <div style={{ position: "absolute", left: 760, top: 120, transform: `scale(${dayP}) rotate(6deg)`, opacity: dayP, width: 220, borderRadius: 24, overflow: "hidden",
            boxShadow: "0 30px 60px -20px rgba(0,0,0,0.8)", background: "#F4EEDF", textAlign: "center" }}>
            <div style={{ background: RED, color: "#fff", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 38, padding: "8px 0" }}>TODO DIA</div>
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 84, color: "#2a2018", padding: "18px 0" }}>{days[dayIdx % 5]}</div>
          </div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={230}>
        <Pill at={su}>EUA · 1967</Pill>
        <Big text="Quem é ele?" at={su + 0.1} size={130} hero="Quem" />
        <div style={{ position: "relative", width: 1080, height: 820 }}>
          <svg width={1080} height={820}>
            <Bag x={540} y={760} s={1.2} walk={0} />
            <circle cx={540} cy={740} r={170} fill="none" stroke={C.primary} strokeWidth={10} opacity={spot} style={{ filter: `drop-shadow(0 0 20px ${C.primary})` }} />
          </svg>
          {[[300, 180, -12], [780, 130, 10], [820, 380, 18]].map(([x, y, r], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 150, color: C.primary,
              transform: `rotate(${r}deg) scale(${q})`, opacity: q * (1 - 0.7 * spot) }}>?</div>
          ))}
          <div style={{ position: "absolute", left: 640, top: 580, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 64, color: C.primary, opacity: spot }}>← só os pés</div>
        </div>
      </SceneBox>

      <SceneBox name="hate" top={230}>
        <Pill at={ha}>O QUE A TURMA SENTIA</Pill>
        <div style={{ marginTop: 30 }}><Meter v={mood} p={clsP} /></div>
        <div style={{ marginTop: 20 }}><Class mood={mood} p={clsP} /></div>
      </SceneBox>

      <SceneBox name="twist" top={230}>
        <Pill at={sceneStart("twist")} color={GREEN}>DEPOIS</Pill>
        <div style={{ marginTop: 30 }}><Meter v={mood} p={1} /></div>
        {t < tw1 - 0.1 ? (
          <div style={{ marginTop: 20 }}><Class mood={mood} p={1} /></div>
        ) : (
          <div style={{ marginTop: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Big text="Ele só continuou aparecendo" at={tw1} size={88} hero="aparecendo" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 110px)", gap: 24, marginTop: 40 }}>
              {Array.from({ length: 18 }).map((_, i) => {
                const o = ramp(t, tw1 + 0.6 + i * 0.12, tw1 + 0.8 + i * 0.12);
                return (
                  <svg key={i} width={110} height={150} style={{ opacity: o, transform: `scale(${0.6 + 0.4 * o})`, background: "rgba(232,163,61,0.18)", borderRadius: 22 }}>
                    <Bag x={55} y={146} s={0.24} walk={0} />
                  </svg>
                );
              })}
            </div>
          </div>
        )}
      </SceneBox>

      <SceneBox name="name" top={440}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Efeito da mera exposição" at={sceneStart("name") + 0.1} size={130} hero="exposição" />
        <Big text="ver mais = gostar mais" at={segOf("name", 1).start + 0.2} size={64} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={360}>
        <Big text="Você já passou a gostar de uma música de tanto ouvir?" at={sceneStart("cta")} size={88} hero="ouvir?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Zajonc (1968), Journal of Personality and Social Psychology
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
