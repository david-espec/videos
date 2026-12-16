import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, SceneBox, Captions, VoteButtons,
} from "./kit";

const WINE = "#9C1F38";
const CHEAP = "#8FA3B8";

const Bottle: React.FC<{ price?: string; p?: number; tagP?: number; w?: number; tagColor?: string; tilt?: number }> = ({ price, p = 1, tagP = 1, w = 300, tagColor = C.primary, tilt = 0 }) => {
  const { t } = useT();
  const h = w * 2.4;
  return (
    <div style={{ position: "relative", width: w, height: h, opacity: p, transform: `translateY(${(1 - p) * 80}px) rotate(${tilt + Math.sin(t * 1.6) * 1.2}deg)` }}>
      <svg width={w} height={h} viewBox="0 0 100 240">
        <defs>
          <linearGradient id="gl" x1="0" x2="1">
            <stop offset="0" stopColor="#1B2A1E" /><stop offset="0.35" stopColor="#2F4A35" /><stop offset="1" stopColor="#0F1A12" />
          </linearGradient>
        </defs>
        <path d="M40 4 h20 v6 h-2 v50 c0 14 30 22 30 48 v120 c0 6 -4 10 -10 10 h-56 c-6 0 -10 -4 -10 -10 v-120 c0 -26 30 -34 30 -48 v-50 h-2 z" fill="url(#gl)" stroke="#000" strokeOpacity="0.4" />
        <rect x="40" y="4" width="20" height="22" rx="2" fill={WINE} />
        <rect x="16" y="130" width="68" height="62" rx="4" fill="#EFE3C8" />
        <text x="50" y="156" textAnchor="middle" fontFamily="Outfit" fontWeight={800} fontSize="13" fill="#3a2a1a">CABERNET</text>
        <text x="50" y="174" textAnchor="middle" fontFamily="Outfit" fontWeight={500} fontSize="9" fill="#6a5a4a">SAUVIGNON</text>
        <path d="M30 60 q 4 40 -4 140" stroke="#fff" strokeOpacity="0.12" strokeWidth="5" fill="none" />
      </svg>
      {price && (
        <div style={{ position: "absolute", top: h * 0.3, right: -w * 0.32, padding: "10px 26px", borderRadius: 18, background: tagColor, color: "#1F1A14",
          fontFamily: theme.fonts.display, fontWeight: 900, fontSize: w * 0.26, transform: `rotate(10deg) scale(${tagP})`, opacity: tagP,
          boxShadow: "0 18px 40px -10px rgba(0,0,0,0.7)" }}>{price}</div>
      )}
    </div>
  );
};

const Glass: React.FC<{ fill: number; w?: number; price?: string; color?: string; p?: number }> = ({ fill, w = 260, price, color = C.primary, p = 1 }) => {
  const h = w * 1.5;
  const id = `bowl${w}${(price || "x").replace(/[^0-9]/g, "")}`;
  const y = 70 - 52 * fill;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
      <svg width={w} height={h} viewBox="0 0 100 150">
        <defs><clipPath id={id}><path d="M18 8 h64 c2 40 -6 64 -32 66 c-26 -2 -34 -26 -32 -66 z" /></clipPath></defs>
        <rect x="0" y={y} width="100" height="80" fill={WINE} clipPath={`url(#${id})`} />
        <path d="M18 8 h64 c2 40 -6 64 -32 66 c-26 -2 -34 -26 -32 -66 z" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
        <rect x="48" y="74" width="4" height="56" fill="rgba(255,255,255,0.5)" />
        <ellipse cx="50" cy="134" rx="24" ry="6" fill="rgba(255,255,255,0.45)" />
      </svg>
      {price && <div style={{ padding: "10px 30px", borderRadius: 18, background: color, color: "#1F1A14", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 60 }}>{price}</div>}
    </div>
  );
};

const Brain: React.FC<{ glow: number; w?: number; label: string; color: string; p?: number }> = ({ glow, w = 420, label, color, p = 1 }) => {
  const { t } = useT();
  const gid = `g${label.replace(/[^0-9]/g, "")}`;
  const pulse = glow * (0.75 + 0.25 * Math.sin(t * 6));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
      <svg width={w} height={w * 0.8} viewBox="0 0 200 160">
        <defs>
          <radialGradient id={gid}><stop offset="0" stopColor="#FFC45A" stopOpacity={pulse} /><stop offset="1" stopColor="#FF8A3D" stopOpacity="0" /></radialGradient>
        </defs>
        <path d="M40 120 c-30 -4 -36 -40 -20 -58 c-6 -26 18 -48 42 -42 c10 -18 44 -20 56 -6 c20 -10 48 2 50 26 c22 8 24 44 4 58 c2 18 -18 30 -36 24 c-12 12 -36 10 -44 0 c-16 8 -40 6 -52 -2 z"
          fill="#E9A3A8" stroke="#B86A72" strokeWidth="3" />
        <path d="M60 40 q10 20 -6 34 M100 30 q-6 24 10 40 q14 14 0 34 M140 44 q-12 18 4 32 M70 100 q20 -10 30 6 M130 100 q14 -8 24 4" fill="none" stroke="#B86A72" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="96" r={44} fill={`url(#${gid})`} />
        <circle cx="46" cy="96" r={10 + 6 * pulse} fill="#FFD27A" opacity={0.25 + 0.75 * pulse} />
      </svg>
      <div style={{ padding: "10px 30px", borderRadius: 18, background: color, color: "#1F1A14", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 56 }}>{label}</div>
    </div>
  );
};

const Scanner: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  return (
    <div style={{ position: "relative", width: 720, height: 560, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
      <svg width={720} height={560}>
        <rect x={40} y={430} width={640} height={60} rx={20} fill="#2A2F38" />
        <circle cx={360} cy={260} r={240} fill="#D9DDE3" />
        <circle cx={360} cy={260} r={150} fill="#0E1116" />
        <circle cx={360} cy={260} r={190} fill="none" stroke="#B9C0CA" strokeWidth={4} />
        <circle cx={360} cy={260} r={150} fill="none" stroke={C.primary} strokeOpacity={0.3 + 0.3 * Math.sin(t * 4)} strokeWidth={8} />
        <rect x={150} y={330} width={420} height={36} rx={12} fill="#4A5260" />
      </svg>
      <div style={{ position: "absolute", left: 360 - 70, top: 150 }}><Glass fill={0.6} w={140} /></div>
    </div>
  );
};

const Bars: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const data = [{ l: "US$ 10", v: 0.5, c: CHEAP }, { l: "US$ 90", v: 0.85, c: C.primary }];
  return (
    <div style={{ display: "flex", gap: 90, alignItems: "flex-end", height: 560 }}>
      {data.map((d, i) => {
        const p = ramp(t, at + i * 0.5, at + 1.2 + i * 0.5, theme.ease.out);
        return (
          <div key={d.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div style={{ width: 220, height: 460 * d.v * p, borderRadius: "26px 26px 8px 8px", background: `linear-gradient(${d.c}, ${d.c}AA)`,
              boxShadow: i ? `0 0 60px ${C.glow}` : "none" }} />
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 60, color: d.c }}>{d.l}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Vinho: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const b0 = useSpringAt(-0.6), b1 = useSpringAt(-0.4);
  const tag0 = useSpringAt(0.3, "bouncy"), tag1 = useSpringAt(1.6, "bouncy");
  const eq = useSpringAt(segOf("hook", 1).start + 0.3, "bouncy");
  const sc = useSpringAt(sceneStart("setup") + 0.1);
  const chips = [useSpringAt(segOf("setup", 1).start + 0.2, "bouncy"), useSpringAt(segOf("setup", 1).start + 0.6, "bouncy")];
  const s0 = sceneStart("secret");
  const g0 = useSpringAt(s0 + 0.2), g1 = useSpringAt(s0 + 0.4);
  const same = useSpringAt(s0 + 2.4, "bouncy");
  const br0 = useSpringAt(sceneStart("brain") + 0.4), br1 = useSpringAt(sceneStart("brain") + 0.7);
  const bg = ramp(t, segOf("brain", 1).start + 1.2, segOf("brain", 1).start + 2.4);
  const stamp = useSpringAt(sceneStart("twist") + 1.6, "bouncy");
  const fillAt = ramp(t, s0 + 0.4, s0 + 1.8, theme.ease.out);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={220}>
        <Pill at={-0.9}>EXPERIMENTO REAL</Pill>
        <Big text="10 ou 90 dólares?" at={-0.9} size={120} hero="90" />
        <div style={{ display: "flex", gap: 150, marginTop: 50, alignItems: "flex-end", position: "relative" }}>
          <Bottle price="US$ 10" p={b0} tagP={tag0} w={250} tagColor={CHEAP} tilt={-4} />
          <Bottle price="US$ 90" p={b1} tagP={tag1} w={250} tilt={4} />
          <div style={{ position: "absolute", left: "50%", top: "62%", transform: `translate(-50%,-50%) scale(${eq})`, opacity: eq, fontFamily: theme.fonts.display,
            fontWeight: 900, fontSize: 150, color: C.text, textShadow: `0 0 40px ${C.glow}` }}>=</div>
        </div>
      </SceneBox>

      <SceneBox name="setup" top={230}>
        <Pill at={sceneStart("setup")}>CALIFÓRNIA · EUA · 2008</Pill>
        <Big text="Vinho dentro do scanner" at={sceneStart("setup") + 0.1} size={96} hero="scanner" />
        <div style={{ marginTop: 20 }}><Scanner p={sc} /></div>
        <div style={{ display: "flex", gap: 30, marginTop: 10 }}>
          {["“US$ 10”", "“US$ 90”"].map((v, i) => (
            <div key={v} style={{ padding: "14px 34px", borderRadius: 40, background: "rgba(255,255,255,0.08)", border: `3px solid ${i ? C.primary : CHEAP}`,
              color: i ? C.primary : CHEAP, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 54, opacity: chips[i], transform: `scale(${0.6 + 0.4 * chips[i]})` }}>🔊 {v}</div>
          ))}
        </div>
      </SceneBox>

      <SceneBox name="secret" top={250}>
        <Pill at={s0} color={C.primary}>O SEGREDO</Pill>
        <div style={{ display: "flex", gap: 120, marginTop: 60 }}>
          <Glass fill={0.55 * fillAt} price="US$ 10" color={CHEAP} p={g0} />
          <Glass fill={0.55 * fillAt} price="US$ 90" p={g1} />
        </div>
        <div style={{ marginTop: 60, padding: "18px 50px", borderRadius: 26, background: WINE, color: "#FFF3E6", fontFamily: theme.fonts.display, fontWeight: 900,
          fontSize: 84, transform: `rotate(-3deg) scale(${0.5 + 0.5 * same})`, opacity: same, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.8)" }}>MESMA GARRAFA</div>
      </SceneBox>

      <SceneBox name="result" top={260}>
        <Pill at={sceneStart("result")}>NOTA MÉDIA DE PRAZER</Pill>
        <div style={{ marginTop: 50 }}><Bars at={sceneStart("result") + 1.4} /></div>
      </SceneBox>

      <SceneBox name="brain" top={240}>
        <Big text="E o cérebro?" at={sceneStart("brain")} size={110} hero="cérebro" />
        <div style={{ display: "flex", gap: 20, marginTop: 40 }}>
          <Brain glow={0.15} label="US$ 10" color={CHEAP} p={br0} w={460} />
          <Brain glow={0.2 + 0.8 * bg} label="US$ 90" color={C.primary} p={br1} w={460} />
        </div>
        <div style={{ marginTop: 40, fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 40, color: C.textDim, opacity: bg }}>área ligada ao prazer</div>
      </SceneBox>

      <SceneBox name="twist" top={420}>
        <Big text="Era fingimento?" at={sceneStart("twist")} size={110} />
        <div style={{ marginTop: 60, padding: "26px 70px", border: "10px solid #E5533D", color: "#E5533D", borderRadius: 26, fontFamily: theme.fonts.display,
          fontWeight: 900, fontSize: 170, opacity: stamp, transform: `rotate(-8deg) scale(${2 - stamp})`, background: "rgba(0,0,0,0.3)" }}>NÃO</div>
        <Big text="eles sentiram mais prazer" at={sceneStart("twist") + 2.0} size={64} hero="sentiram" />
      </SceneBox>

      <SceneBox name="name" top={460}>
        <Pill at={sceneStart("name")}>EFEITO PLACEBO DO PREÇO</Pill>
        <Big text="O preço mudou o sabor" at={sceneStart("name") + 0.1} size={150} hero="sabor" />
      </SceneBox>

      <SceneBox name="cta" top={360}>
        <Big text="Você já pagou mais caro achando que era melhor?" at={sceneStart("cta")} size={92} hero="melhor?" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Plassmann et al. (2008), PNAS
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
