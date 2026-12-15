import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const QUEUE: Look[] = [
  { shirt: "#4A6FA5", pants: "#23262E", hair: "#2B1D14", skin: "#E3B48E", h: 1.0 },
  { shirt: "#3D8C6E", pants: "#9C8A6A", hair: "#D9B36C", skin: "#F0C9A6", h: 0.95 },
  { shirt: "#B58A3D", pants: "#2A2630", hair: "#5A3A22", skin: "#C99572", h: 1.02 },
];
const ASKER: Look = { shirt: "#C8553D", pants: "#2F4A6B", hair: "#2B1D14", skin: "#E8BE98", h: 0.97 };

const Copier: React.FC<{ t: number }> = ({ t }) => {
  const scan = ((t * 0.9) % 1);
  return (
    <g>
      <rect x={-130} y={-300} width={260} height={300} rx={16} fill="#D8D4CC" stroke="#5A5650" strokeWidth={6} />
      <rect x={-140} y={-330} width={280} height={40} rx={10} fill="#BDB8AE" stroke="#5A5650" strokeWidth={6} />
      <rect x={-110} y={-280} width={220} height={18} rx={4} fill="#9DE0FF" opacity={0.25 + 0.75 * Math.sin(scan * Math.PI)}
        transform={`translate(0,${scan * 0})`} />
      <rect x={-100} y={-200} width={200} height={30} rx={6} fill="#A8A39A" />
      <rect x={-60} y={-110} width={120} height={70} rx={6} fill="#F4F1EA" stroke="#8A867E" strokeWidth={3} />
      <circle cx={90} cy={-240} r={10} fill="#5AD17A" />
    </g>
  );
};

const VersionRow: React.FC<{ at: number; label: string; ask: string; pct: number; hero?: boolean; hl?: string; fillAt?: number }> = ({ at, label, ask, pct, hero, hl, fillAt }) => {
  const { t } = useT();
  const p = useSpringAt(at, "smooth");
  const fa = fillAt ?? at + 1.4;
  const fill = ramp(t, fa, fa + 1.2, theme.ease.out);
  const parts = hl ? ask.split(hl) : [ask];
  return (
    <div style={{ width: 920, padding: "26px 32px", borderRadius: 28, background: hero ? "rgba(232,163,61,0.12)" : "rgba(255,255,255,0.06)",
      border: `2px solid ${hero ? C.primary : "rgba(255,255,255,0.12)"}`, opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 28, letterSpacing: "0.12em", color: hero ? C.primary : C.textDim }}>{label}</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 46, color: C.text, marginTop: 8, lineHeight: 1.15 }}>
        “{parts[0]}{hl && <span style={{ color: C.primary }}>{hl}</span>}{parts[1]}”
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 18 }}>
        <div style={{ flex: 1, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div style={{ width: `${pct * fill}%`, height: "100%", borderRadius: 15, background: hero ? C.primary : "#8A8072", boxShadow: hero ? `0 0 30px ${C.glow}` : "none" }} />
        </div>
        <div style={{ width: 150, textAlign: "right", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 62, color: hero ? C.primary : C.text,
          fontVariantNumeric: "tabular-nums" }}>{Math.round(pct * fill)}%</div>
      </div>
    </div>
  );
};

export const Porque: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const v1 = sceneStart("v1"), v2 = sceneStart("v2"), v3 = sceneStart("v3"), why = sceneStart("why");
  const versionsOn = ramp(t, v1 - 0.2, v1 + 0.1) * (1 - ramp(t, why - 0.35, why, theme.ease.in));
  const pulse = 1 + Math.sin(t * 5) * 0.03;
  const s1 = segOf("setup", 1);
  const askWalk = interpolate(t, [s1.start, s1.start + 1.8], [1150, 820], { ...clamp, easing: theme.ease.out });
  const obvious = useSpringAt(segOf("v3", 1).start, "bouncy");
  const auto = useSpringAt(why + 1.0, "bouncy");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={240}>
        <Pill at={-0.9}>PSICOLOGIA DA PERSUASÃO</Pill>
        <Big text="Uma palavra te faz dizer sim" at={-0.9} size={108} hero="sim" />
        <div style={{ position: "relative", width: 900, height: 620, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 210, color: C.primary, letterSpacing: "-0.04em",
            transform: `scale(${pulse}) rotate(-3deg)`, textShadow: `0 0 80px ${C.glow}, 0 0 160px ${C.primary}44` }}>porque</div>
          {[[-330, -200], [300, -220], [-300, 200], [320, 190], [0, -280]].map(([x, y], i) => {
            const p = ramp(t, 0.15 + i * 0.35, 0.45 + i * 0.35, theme.ease.out);
            return (
              <div key={i} style={{ position: "absolute", left: 450 + x - 80, top: 310 + y - 40, padding: "12px 24px", borderRadius: 30,
                background: "#F4E9DA", color: "#1F1A14", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 46,
                opacity: p, transform: `scale(${0.5 + 0.5 * p}) translateY(${Math.sin(t * 2 + i) * 6}px)` }}>SIM ✓</div>
            );
          })}
        </div>
      </SceneBox>

      <SceneBox name="setup" top={240}>
        <Pill at={sceneStart("setup")}>HARVARD · EUA · 1978</Pill>
        <Big text="A fila da copiadora" at={sceneStart("setup") + 0.1} size={100} hero="copiadora" />
        <svg width={1000} height={760} viewBox="0 0 1000 760">
          <rect x={0} y={690} width={1000} height={70} fill="#1d1813" />
          <g transform="translate(160,690)"><Copier t={t} /></g>
          {QUEUE.map((l, i) => <Human key={i} x={380 + i * 170} y={690} s={0.85} look={l} dir={-1} />)}
          {t > s1.start - 0.1 && <Human x={askWalk} y={700} s={0.85} look={ASKER} dir={-1} walk={askWalk > 830 ? t * 12 : undefined} talk={askWalk <= 830 ? Math.max(0, Math.sin(t * 11)) : 0} point={askWalk <= 830 ? 0.5 : 0} />}
        </svg>
      </SceneBox>

      {versionsOn > 0 && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 230, display: "flex", flexDirection: "column", alignItems: "center", gap: 26,
          opacity: versionsOn }}>
          <Pill at={v1 - 0.1}>3 JEITOS DE PEDIR</Pill>
          <VersionRow at={v1} label="SEM MOTIVO" ask="Posso usar a copiadora?" pct={60} />
          {t > v2 - 0.3 && <VersionRow at={v2} label="MOTIVO REAL" ask="Posso usar, porque estou com pressa?" pct={94} hl="porque" />}
          {t > v3 - 0.3 && <VersionRow at={v3} label="MOTIVO SEM SENTIDO" ask="Posso usar, porque preciso tirar cópias?" pct={93} hero hl="porque" fillAt={segOf("v3", 1).start + 1.6} />}
          {t > segOf("v3", 1).start - 0.2 && (
            <div style={{ marginTop: 6, padding: "14px 30px", borderRadius: 20, background: "#E5533D", color: "#fff", fontFamily: theme.fonts.display,
              fontWeight: 900, fontSize: 50, opacity: obvious, transform: `rotate(-3deg) scale(${1.6 - 0.6 * obvious})` }}>todo mundo precisa!</div>
          )}
        </div>
      )}

      <SceneBox name="why" top={300}>
        <Big text="O cérebro no automático" at={why} size={96} hero="automático" />
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 60 }}>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 120, color: C.primary, textShadow: `0 0 50px ${C.glow}` }}>porque</div>
          <svg width={90} height={60}><path d="M5 30 H75 M55 10 L78 30 L55 50" stroke={C.text} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 120, color: C.text }}>sim</div>
        </div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 24, opacity: auto, transform: `scale(${0.7 + 0.3 * auto})` }}>
          <div style={{ width: 170, height: 84, borderRadius: 42, background: C.primary, position: "relative", boxShadow: `0 0 40px ${C.glow}` }}>
            <div style={{ position: "absolute", right: 8, top: 8, width: 68, height: 68, borderRadius: 34, background: "#1F1A14" }} />
          </div>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 56, color: C.text }}>piloto automático</div>
        </div>
        <Big text="o motivo nem é checado" at={why + 2.2} size={56} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={380}>
        <Big text="Você já aceitou algo sem pensar?" at={sceneStart("cta")} size={100} hero="pensar?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Langer, Blank & Chanowitz (1978), Journal of Personality and Social Psychology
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
