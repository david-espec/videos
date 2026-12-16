import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const PROF: Look = { shirt: "#5A6B7A", pants: "#2A2E36", hair: "#7A6A5A", skin: "#E3B48E", h: 1.0 };
const COLD = "#6FA8DC";

// professor portrait card, warm or cold
const ProfCard: React.FC<{ warm: boolean; w?: number; label?: string; p?: number }> = ({ warm, w = 440, label, p = 1 }) => {
  const { t } = useT();
  const h = w * 1.35;
  const s = (h * 0.85) / 560;
  const headY = h - 30 - 500 * s;
  return (
    <div style={{ width: w, height: h, borderRadius: 30, position: "relative", overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})`,
      background: warm ? "radial-gradient(circle at 50% 35%, #6B4A22, #2A1D12 75%)" : "radial-gradient(circle at 50% 35%, #233446, #10161E 75%)",
      border: `3px solid ${warm ? C.primary : COLD}66`, boxShadow: warm ? `0 0 60px ${C.glow}` : "0 0 50px rgba(111,168,220,0.25)" }}>
      <svg width={w} height={h}>
        {warm && <ellipse cx={w / 2} cy={headY - 60 * s - 8 + Math.sin(t * 3) * 4} rx={60 * s * 1.3} ry={14 * s * 1.3} fill="none" stroke={C.primary} strokeWidth={10 * s}
          style={{ filter: `drop-shadow(0 0 12px ${C.primary})` }} />}
        <Human x={w / 2} y={h - 30} s={s} look={PROF} point={warm ? 0.7 + Math.sin(t * 3) * 0.15 : 0} talk={warm ? Math.max(0, Math.sin(t * 9)) : 0} />
        {!warm && (
          <g transform={`translate(${w / 2},${headY})`}>
            <line x1={-6 * s} y1={-24 * s} x2={20 * s} y2={-16 * s} stroke="#2a1a10" strokeWidth={6 * s} strokeLinecap="round" />
            <line x1={24 * s} y1={-16 * s} x2={46 * s} y2={-24 * s} stroke="#2a1a10" strokeWidth={6 * s} strokeLinecap="round" />
          </g>
        )}
        {warm && (
          <path d={`M${w / 2 + 14 * s} ${headY + 24 * s} q ${16 * s} ${12 * s} ${32 * s} 0`} stroke="#5a2a1a" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
        )}
      </svg>
      {label && (
        <div style={{ position: "absolute", bottom: 18, left: "50%", transform: "translateX(-50%)", padding: "8px 22px", borderRadius: 14, background: "rgba(0,0,0,0.65)", textAlign: "center", fontFamily: theme.fonts.body, fontWeight: 800, fontSize: 34,
          letterSpacing: "0.14em", color: warm ? C.primary : COLD }}>{label}</div>
      )}
    </div>
  );
};

const Rating: React.FC<{ warm: boolean; at: number }> = ({ warm, at }) => {
  const { t } = useT();
  const items = ["Aparência", "Gestos", "Sotaque"];
  return (
    <div style={{ width: 440, display: "flex", flexDirection: "column", gap: 22 }}>
      {items.map((it, i) => {
        const p = ramp(t, at + i * 0.3, at + 0.9 + i * 0.3, theme.ease.out);
        const v = warm ? 0.86 - i * 0.04 : 0.2 + i * 0.03;
        return (
          <div key={it}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 38, color: C.text }}>
              <span>{it}</span><span style={{ color: warm ? C.primary : COLD }}>{warm ? "agradável" : "irritante"}</span>
            </div>
            <div style={{ height: 24, borderRadius: 12, background: "rgba(255,255,255,0.08)", marginTop: 8, overflow: "hidden" }}>
              <div style={{ width: `${v * 100 * p}%`, height: "100%", borderRadius: 12, background: warm ? C.primary : COLD }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Halo: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const h0 = useSpringAt(-0.6), h1 = useSpringAt(-0.4);
  const tag = useSpringAt(segOf("hook", 1).start + 0.6, "bouncy");
  const tw0 = segOf("two", 0), tw1 = segOf("two", 1);
  const r0 = segOf("result", 0), r1 = segOf("result", 1);
  const tv = useSpringAt(sceneStart("setup") + 0.2);
  const vs = [useSpringAt(segOf("setup", 1).start, "bouncy"), useSpringAt(segOf("setup", 1).start + 0.3, "bouncy")];
  const nao = useSpringAt(sceneStart("twist") + 1.6, "bouncy");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={230}>
        <Pill at={-0.9}>EXPERIMENTO REAL</Pill>
        <Big text="Era o mesmo homem" at={-0.9} size={116} hero="mesmo" />
        <div style={{ display: "flex", gap: 40, marginTop: 30 }}>
          <div style={{ position: "relative" }}>
            <ProfCard warm w={420} p={h0} />
            <div style={{ position: "absolute", bottom: -30, left: 40, right: 40, textAlign: "center", padding: "12px 0", borderRadius: 16, background: C.primary,
              color: "#1F1A14", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, opacity: tag, transform: `scale(${0.6 + 0.4 * tag})` }}>agradável</div>
          </div>
          <div style={{ position: "relative" }}>
            <ProfCard warm={false} w={420} p={h1} />
            <div style={{ position: "absolute", bottom: -30, left: 40, right: 40, textAlign: "center", padding: "12px 0", borderRadius: 16, background: COLD,
              color: "#0E1620", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, opacity: tag, transform: `scale(${0.6 + 0.4 * tag})` }}>irritante</div>
          </div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={240}>
        <Pill at={sceneStart("setup")}>MICHIGAN · EUA · 1977</Pill>
        <Big text="O vídeo de um professor" at={sceneStart("setup") + 0.1} size={96} hero="professor" />
        <div style={{ marginTop: 30, padding: 26, borderRadius: 36, background: "#1A1A1E", border: "8px solid #33333A", opacity: tv, transform: `scale(${0.85 + 0.15 * tv})`,
          boxShadow: "0 40px 80px -20px rgba(0,0,0,0.8)" }}>
          <div style={{ width: 760, height: 520, borderRadius: 18, overflow: "hidden", background: "#2B3340", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
            <svg width={760} height={520}><Human x={380} y={600} s={1.0} look={PROF} talk={Math.max(0, Math.sin(t * 10))} point={0.3} /></svg>
          </div>
        </div>
        {(
          <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
            {["VERSÃO A", "VERSÃO B"].map((v, i) => {
              const p = vs[i];
              return <div key={v} style={{ padding: "14px 30px", borderRadius: 20, background: i ? COLD : C.primary, color: "#1F1A14", fontFamily: theme.fonts.display,
                fontWeight: 900, fontSize: 48, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>{v}</div>;
            })}
          </div>
        )}
      </SceneBox>

      <SceneBox name="two" top={240}>
        <Big text="Simpático ou frio" at={tw0.start} size={104} hero="Simpático" />
        <div style={{ display: "flex", gap: 40, marginTop: 30 }}>
          <ProfCard warm w={430} label="SIMPÁTICO" p={useSpringAt(tw0.start + 0.2)} />
          <ProfCard warm={false} w={430} label="FRIO" p={useSpringAt(tw1.start + 0.2)} />
        </div>
      </SceneBox>

      <SceneBox name="result" top={240}>
        <Pill at={r0.start}>AVALIAÇÃO DOS ALUNOS</Pill>
        <div style={{ display: "flex", gap: 40, marginTop: 30 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <ProfCard warm w={420} />
            <Rating warm at={r1.start + 0.1} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <ProfCard warm={false} w={420} />
            <Rating warm={false} at={r1.start + 2.4} />
          </div>
        </div>
      </SceneBox>

      <SceneBox name="twist" top={330}>
        <Big text="A simpatia mudou sua nota?" at={sceneStart("twist")} size={96} />
        <div style={{ marginTop: 60, padding: "26px 70px", border: "10px solid #E5533D", color: "#E5533D", borderRadius: 26, fontFamily: theme.fonts.display,
          fontWeight: 900, fontSize: 170, opacity: nao, transform: `rotate(-8deg) scale(${2 - nao})`, background: "rgba(0,0,0,0.3)" }}>NÃO</div>
        <Big text="juraram os alunos" at={sceneStart("twist") + 2.0} size={60} color={C.textDim} />
      </SceneBox>

      <SceneBox name="name" top={460}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <svg width={360} height={80} style={{ marginBottom: -30 }}>
          <ellipse cx={180} cy={40} rx={150 * useSpringAt(sceneStart("name") + 0.3, "bouncy")} ry={24} fill="none" stroke={C.primary} strokeWidth={12}
            style={{ filter: `drop-shadow(0 0 16px ${C.primary})` }} />
        </svg>
        <Big text="Efeito halo" at={sceneStart("name") + 0.1} size={180} hero="halo" />
        <Big text="uma qualidade pinta todo o resto" at={sceneStart("name") + 1.6} size={56} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={380}>
        <Big text="Você já julgou alguém assim?" at={sceneStart("cta")} size={104} hero="julgou" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Nisbett & Wilson (1977), Journal of Personality and Social Psychology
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
