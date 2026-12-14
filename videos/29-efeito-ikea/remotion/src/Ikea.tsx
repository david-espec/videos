import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, Counter, SceneBox, Captions, VoteButtons,
} from "./kit";

/* isometric box; a = 0 exploded, 1 assembled */
const Box: React.FC<{ a: number; s?: number; wobble?: number; color?: string; t: number }> = ({ a, s = 1, wobble = 0, color = "#D9A66B", t }) => {
  const e = 1 - a;
  const w = Math.sin(t * 3) * wobble;
  const face = (pts: string, fill: string, dx: number, dy: number, rot: number) => (
    <polygon points={pts} fill={fill} stroke="#5A3A1C" strokeWidth={5} strokeLinejoin="round"
      transform={`translate(${dx * e},${dy * e}) rotate(${rot * e} 0 0)`} />
  );
  return (
    <g transform={`scale(${s}) rotate(${w})`}>
      {face("0,-200 170,-110 0,-20 -170,-110", "#EBC48E", 0, -230, -20)}
      {face("-170,-110 0,-20 0,180 -170,90", color, -230, 60, 25)}
      {face("170,-110 0,-20 0,180 170,90", "#B88450", 230, 60, -25)}
      {/* screws */}
      {e < 0.05 && [[-120, -20], [-60, 70], [120, -20], [60, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#5A3A1C" />)}
    </g>
  );
};

const Crane: React.FC<{ neat: boolean }> = ({ neat }) => {
  const j = neat ? 0 : 1;
  return (
    <svg width={340} height={300} viewBox="-170 -170 340 300">
      <polygon points={`${-150 + j * 12},${-10 + j * 10} 0,${-120 - j * 14} 0,60`} fill={neat ? "#E8A33D" : "#C9B9A0"} stroke="#3A2A14" strokeWidth={4} />
      <polygon points={`${150 - j * 20},${-30 - j * 8} 0,${-120 - j * 14} 0,60`} fill={neat ? "#C9822A" : "#B0A088"} stroke="#3A2A14" strokeWidth={4} />
      <polygon points={`-60,${40 + j * 6} 0,60 ${60 + j * 15},${50 - j * 10} 0,${120 + j * 6}`} fill={neat ? "#F0B85A" : "#D8CAB2"} stroke="#3A2A14" strokeWidth={4} />
      <polygon points={`${-150 + j * 12},${-10 + j * 10} ${-170 + j * 8},${-80 + j * 20} ${-120},${-20}`} fill={neat ? "#C9822A" : "#B0A088"} stroke="#3A2A14" strokeWidth={4} />
    </svg>
  );
};

const PriceTag: React.FC<{ text: string; hero?: boolean; p: number; rot?: number }> = ({ text, hero, p, rot = -6 }) => (
  <div style={{ padding: "14px 30px 14px 46px", borderRadius: "14px 40px 40px 14px", background: hero ? C.primary : "#F4E9DA", color: "#1F1A14",
    fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 56, position: "relative", opacity: p, transform: `rotate(${rot}deg) scale(${0.7 + 0.3 * p})`,
    boxShadow: hero ? `0 0 50px ${C.glow}` : "0 20px 40px -10px rgba(0,0,0,0.6)" }}>
    <div style={{ position: "absolute", left: 16, top: "50%", width: 16, height: 16, borderRadius: 8, background: C.bg, transform: "translateY(-50%)" }} />
    {text}
  </div>
);

const Split: React.FC = () => {
  const { t } = useT();
  const s1 = segOf("setup", 1), s2 = segOf("setup", 2);
  const build = ramp(t, s1.start + 0.2, s1.start + 2.6, theme.ease.out);
  const ready = useSpringAt(s1.start + 1.6, "bouncy");
  const tags = useSpringAt(s2.start + 0.3, "bouncy");
  const col = (label: string, child: React.ReactNode) => (
    <div style={{ width: 460, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 32, letterSpacing: "0.14em", color: C.textDim }}>{label}</div>
      {child}
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 40 }}>
      {col("MONTOU SOZINHO", (
        <>
          <svg width={460} height={520} viewBox="-230 -300 460 520"><Box a={build} s={0.95} t={t} wobble={build < 1 ? 0 : 1} /></svg>
          <PriceTag text="US$ ?" p={tags} />
        </>
      ))}
      {col("RECEBEU PRONTA", (
        <>
          <svg width={460} height={520} viewBox="-230 -300 460 520" style={{ opacity: ready, transform: `scale(${0.8 + 0.2 * ready})` }}><Box a={1} s={0.95} t={t} /></svg>
          <PriceTag text="US$ ?" p={tags} rot={5} />
        </>
      ))}
    </div>
  );
};

export const Ikea: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const heart = 1 + Math.sin(t * 6) * 0.06;
  const o0 = segOf("origami", 0), o1 = segOf("origami", 1);
  const det = sceneStart("detail");
  const explode = ramp(t, det + 0.4, det + 1.6, theme.ease.out);
  const fall = ramp(t, det + 1.2, det + 2.6, theme.ease.out);
  const pieces = useSpringAt(-0.2, "smooth");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={250}>
        <Pill at={-0.4}>PSICOLOGIA</Pill>
        <Big text="Por que o seu é sempre melhor?" at={-0.9} size={108} hero="seu" />
        <div style={{ position: "relative", marginTop: 40 }}>
          <svg width={600} height={560} viewBox="-300 -330 600 560"><Box a={Math.min(1, pieces)} s={1.1} t={t} wobble={2.5} /></svg>
          <div style={{ position: "absolute", left: 250, top: 0, fontSize: 0 }}>
            <svg width={160} height={150} viewBox="-80 -75 160 150" style={{ transform: `scale(${heart})` }}>
              <path d="M0 55 C -90 0 -60 -70 0 -30 C 60 -70 90 0 0 55 Z" fill={C.primary} style={{ filter: `drop-shadow(0 0 30px ${C.glow})` }} />
            </svg>
          </div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={240}>
        <Pill at={sceneStart("setup")}>EXPERIMENTO · CAIXAS DA IKEA</Pill>
        {t < segOf("setup", 1).start - 0.1 ? (
          <svg width={700} height={800} viewBox="-350 -480 700 800">
            <Box a={ramp(t, sceneStart("setup") + 0.6, sceneStart("setup") + 3.0) * 0.15} s={1.15} t={t} />
          </svg>
        ) : <Split />}
      </SceneBox>

      <SceneBox name="result" top={300}>
        <Big text="Quem montou pagaria" at={sceneStart("result")} size={80} color={C.textDim} />
        <Counter to={63} at={sceneStart("result") + 0.4} dur={1.6} fmt={(v) => `+${Math.round(v)}%`} size={230} color={C.primary} glow />
        <Big text="pela mesma caixa" at={sceneStart("result") + 2.6} size={84} hero="mesma" />
        <svg width={420} height={380} viewBox="-210 -260 420 380"><Box a={1} s={0.8} t={t} wobble={1.5} /></svg>
      </SceneBox>

      <SceneBox name="origami" top={280}>
        <Pill at={o0.start}>DOBRADURAS DE PAPEL</Pill>
        <div style={{ display: "flex", gap: 40, marginTop: 20 }}>
          {[{ neat: false, label: "A SUA", stars: 4.5 }, { neat: true, label: "ESPECIALISTA", stars: 5 }].map((c, i) => {
            const p = useSpringAt(o0.start + 0.2 + i * 0.25);
            const sp = ramp(t, o1.start + 0.3 + i * 0.4, o1.start + 1.3 + i * 0.4, theme.ease.out);
            return (
              <div key={i} style={{ width: 440, padding: "26px 0", borderRadius: 30, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
                display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
                <div style={{ fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 30, letterSpacing: "0.14em", color: C.textDim }}>{c.label}</div>
                <Crane neat={c.neat} />
                <div style={{ display: "flex", gap: 6 }}>
                  {[0, 1, 2, 3, 4].map((k) => {
                    const fill = Math.max(0, Math.min(1, c.stars * sp - k));
                    return (
                      <svg key={k} width={60} height={60} viewBox="-30 -30 60 60">
                        <defs><linearGradient id={`g${i}${k}`}><stop offset={fill} stopColor={C.primary} /><stop offset={fill} stopColor="#4a443c" /></linearGradient></defs>
                        <path d="M0 -26 L7.6 -8 L27 -8 L11.5 4 L17 24 L0 12 L-17 24 L-11.5 4 L-27 -8 L-7.6 -8 Z" fill={`url(#g${i}${k})`} />
                      </svg>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <Big text="nota dada por quem fez" at={o1.start + 1.6} size={52} color={C.textDim} />
      </SceneBox>

      <SceneBox name="detail" top={280}>
        <Big text="Desmontou? Não terminou?" at={det} size={96} />
        <svg width={700} height={640} viewBox="-350 -360 700 640">
          <Box a={1 - explode} s={1.0} t={t} />
        </svg>
        <div style={{ marginTop: -40, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 150, color: interpolate(fall, [0, 1], [0, 1]) > 0.5 ? C.textDim : C.primary,
          fontVariantNumeric: "tabular-nums", opacity: ramp(t, det + 0.6, det + 1.0) }}>
          +{Math.round(63 * (1 - fall))}%
        </div>
      </SceneBox>

      <SceneBox name="name" top={480}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Efeito IKEA" at={sceneStart("name") + 0.1} size={170} hero="IKEA" />
        <Big text="o esforço faz a gente amar o que fez" at={sceneStart("name") + 1.4} size={56} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={360}>
        <Big text="Você já supervalorizou algo que fez?" at={sceneStart("cta")} size={96} hero="supervalorizou" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Norton, Mochon & Ariely (2012), Journal of Consumer Psychology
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
