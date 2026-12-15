import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";

const Card: React.FC<{ w?: number; rot?: number; style?: React.CSSProperties }> = ({ w = 520, rot = 0, style }) => {
  const h = w * 0.63;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.06, position: "relative", transform: `rotate(${rot}deg)`,
      background: "linear-gradient(135deg, #2B2F45 0%, #3E3463 55%, #1C1F2E 100%)", boxShadow: "0 40px 80px -20px rgba(0,0,0,0.8)",
      border: "1px solid rgba(255,255,255,0.18)", overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", right: -w * 0.2, top: -w * 0.25, width: w * 0.7, height: w * 0.7, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
      <div style={{ position: "absolute", left: w * 0.09, top: h * 0.3, width: w * 0.15, height: h * 0.2, borderRadius: w * 0.02,
        background: "linear-gradient(135deg, #F2D58A, #C9A24A)" }} />
      <div style={{ position: "absolute", left: w * 0.09, bottom: h * 0.14, fontFamily: theme.fonts.display, fontWeight: 600, fontSize: w * 0.065,
        letterSpacing: "0.12em", color: "#E8E6F0" }}>•••• •••• •••• 2026</div>
      <div style={{ position: "absolute", right: w * 0.08, bottom: h * 0.12, display: "flex" }}>
        <div style={{ width: w * 0.1, height: w * 0.1, borderRadius: "50%", background: "#E5533D", opacity: 0.9 }} />
        <div style={{ width: w * 0.1, height: w * 0.1, borderRadius: "50%", background: "#E8A33D", opacity: 0.9, marginLeft: -w * 0.04 }} />
      </div>
    </div>
  );
};

const Cash: React.FC<{ w?: number; n?: number; fly?: number; t: number }> = ({ w = 420, n = 4, fly = 0, t }) => {
  const h = w * 0.43;
  return (
    <div style={{ position: "relative", width: w, height: h + n * 14 }}>
      {Array.from({ length: n }, (_, i) => {
        const f = Math.max(0, Math.min(1, fly * n - (n - 1 - i)));
        const dx = f * (260 + i * 50), dy = -f * (160 + i * 30);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: (n - 1 - i) * 14, width: w, height: h, borderRadius: w * 0.03,
            background: "linear-gradient(135deg, #9DBF8E, #6E9660)", border: `${w * 0.012}px solid #3F6136`,
            transform: `translate(${dx}px,${dy}px) rotate(${-4 + i * 2 + f * (30 + i * 15) + Math.sin(t * 3 + i) * f * 8}deg)`, opacity: 1 - f * 0.9,
            boxShadow: "0 20px 40px -15px rgba(0,0,0,0.6)" }}>
            <div style={{ position: "absolute", left: "50%", top: "50%", width: h * 0.6, height: h * 0.6, borderRadius: "50%", transform: "translate(-50%,-50%)",
              background: "radial-gradient(circle, #CFE0C4, #7FA46F)", border: `${w * 0.008}px solid #3F6136` }} />
            <div style={{ position: "absolute", left: "6%", top: "8%", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: h * 0.26, color: "#2E4A27" }}>$</div>
          </div>
        );
      })}
    </div>
  );
};

const PainMeter: React.FC<{ v: number; label: string }> = ({ v, label }) => (
  <div style={{ width: 400 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 40, color: C.text }}>
      <span>{label}</span><span style={{ color: v > 0.5 ? "#E5533D" : C.textDim }}>{Math.round(v * 100)}%</span>
    </div>
    <div style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,0.08)", marginTop: 10, overflow: "hidden" }}>
      <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 15, background: "linear-gradient(90deg, #E8A33D, #E5533D)" }} />
    </div>
  </div>
);

export const Cartao: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const cardIn = useSpringAt(-0.5, "bouncy");
  const x2 = useSpringAt(0.5, "bouncy");
  const r0 = segOf("result", 0), r1 = segOf("result", 1);
  const w0 = segOf("why", 0), w1 = segOf("why", 1);
  const ticket = useSpringAt(sceneStart("setup") + 0.3);
  const env = useSpringAt(segOf("setup", 1).start, "bouncy");
  const fly = ramp(t, w0.start + 1.2, w0.start + 3.2, theme.ease.out);
  const pain1 = ramp(t, w0.start + 0.8, w0.start + 2.2, theme.ease.out) * 0.92;
  const pain2 = ramp(t, w1.start + 0.3, w1.start + 1.2, theme.ease.out) * 0.12;
  const bar = (v: number, max: number, at: number, hero: boolean, label: string) => {
    const p = ramp(t, at, at + 1.3, theme.ease.out);
    const o = ramp(t, at - 0.2, at + 0.2);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: o }}>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 110, color: hero ? C.primary : C.text, textShadow: hero ? `0 0 50px ${C.glow}` : "none",
          fontVariantNumeric: "tabular-nums" }}>US$ {Math.round(v * p)}</div>
        <div style={{ width: 250, height: 560 * (v / max) * p, borderRadius: "28px 28px 8px 8px", background: hero ? C.primary : "#8A8072",
          boxShadow: hero ? `0 0 50px ${C.glow}` : "none" }} />
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 50, color: hero ? C.primary : C.textDim }}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={240}>
        <Pill at={-0.9}>PSICOLOGIA DO DINHEIRO</Pill>
        <Big text="Cartão te faz pagar o dobro" at={-0.9} size={110} hero="dobro" />
        <div style={{ position: "relative", marginTop: 60, height: 560, width: 900, display: "flex", justifyContent: "center" }}>
          <Card w={560} rot={-8 + Math.sin(t * 1.6) * 3} style={{ transform: `rotate(${-8 + Math.sin(t * 1.6) * 3}deg) scale(${0.8 + 0.2 * cardIn})`, opacity: Math.min(1, cardIn * 1.5) }} />
          <div style={{ position: "absolute", right: 40, top: -30, width: 210, height: 210, borderRadius: "50%", background: C.primary, color: "#1F1A14",
            display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 110,
            transform: `scale(${x2}) rotate(${12 + Math.sin(t * 4) * 4}deg)`, boxShadow: `0 0 60px ${C.glow}` }}>×2</div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={260}>
        <Pill at={sceneStart("setup")}>MIT · EUA · LEILÃO DE INGRESSOS</Pill>
        <div style={{ marginTop: 50, width: 700, padding: "36px 44px", borderRadius: 24, background: "#F4E9DA", color: "#1F1A14", position: "relative",
          opacity: ticket, transform: `translateY(${(1 - ticket) * 70}px) rotate(-3deg)`, boxShadow: "0 40px 80px -20px rgba(0,0,0,0.7)" }}>
          <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", opacity: 0.55 }}>INGRESSO · NBA</div>
          <div style={{ fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 76, marginTop: 6 }}>Jogo de basquete</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 44 }}>
            <span>LANCE</span><span style={{ color: "#C0392B" }}>US$ ???</span>
          </div>
        </div>
        <div style={{ marginTop: 50, padding: "26px 40px", borderRadius: 18, background: "#D9C7A6", color: "#3A2A14", fontFamily: theme.fonts.display,
          fontWeight: 900, fontSize: 56, opacity: env, transform: `scale(${0.6 + 0.4 * env}) rotate(4deg)` }}>LANCE SECRETO</div>
      </SceneBox>

      <SceneBox name="split" top={280}>
        <Big text="Mesmo ingresso, dois grupos" at={sceneStart("split")} size={84} />
        <div style={{ display: "flex", gap: 50, marginTop: 50, alignItems: "flex-end" }}>
          {[0, 1].map((i) => {
            const p = useSpringAt(sceneStart("split") + (i === 0 ? 0.2 : 2.0), "bouncy");
            return (
              <div key={i} style={{ width: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
                {i === 0 ? <Cash w={400} t={t} /> : <Card w={420} rot={-6} />}
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 56, color: i === 1 ? C.primary : C.text }}>{i === 0 ? "SÓ DINHEIRO" : "SÓ CARTÃO"}</div>
              </div>
            );
          })}
        </div>
      </SceneBox>

      <SceneBox name="result" top={260}>
        <Pill at={sceneStart("result")}>LANCE MÉDIO</Pill>
        <div style={{ display: "flex", gap: 70, alignItems: "flex-end", marginTop: 30, height: 820 }}>
          {bar(28, 60, r0.start + 0.3, false, "Dinheiro")}
          {bar(60, 60, r1.start + 0.1, true, "Cartão")}
        </div>
      </SceneBox>

      <SceneBox name="why" top={260}>
        <Big text="Pagar em dinheiro dói" at={w0.start} size={96} hero="dói" />
        <div style={{ display: "flex", gap: 60, marginTop: 60, alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 50 }}>
            <div style={{ height: 260, display: "flex", alignItems: "flex-end" }}><Cash w={360} t={t} fly={fly} /></div>
            <PainMeter v={pain1} label="Dor" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 50, opacity: ramp(t, w1.start - 0.2, w1.start + 0.3) }}>
            <div style={{ height: 260, display: "flex", alignItems: "flex-end" }}><Card w={360} rot={-6 + Math.sin(t * 2) * 2} /></div>
            <PainMeter v={pain2} label="Dor" />
          </div>
        </div>
      </SceneBox>

      <SceneBox name="name" top={500}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Dor de pagar" at={sceneStart("name") + 0.1} size={170} hero="pagar" />
        <Big text="(pain of paying)" at={sceneStart("name") + 1.0} size={56} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={380}>
        <Big text="Você gasta mais no cartão?" at={sceneStart("cta")} size={104} hero="cartão?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Prelec & Simester (2001), Marketing Letters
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
