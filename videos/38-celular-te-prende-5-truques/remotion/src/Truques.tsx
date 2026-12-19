import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import { C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette, Pill, Big, Captions } from "./kit";

const RED = "#FF3B30";
const ITEMS = ["t1", "t2", "t3", "t4", "t5"];
const LABELS = ["Recompensa\nimprevisível", "Rolagem\ninfinita", "Autoplay", "Bolinha\nvermelha", "Sequência\nde dias"];

const Phone: React.FC<{ children: React.ReactNode; w?: number; tilt?: number }> = ({ children, w = 440, tilt = 0 }) => {
  const { t } = useT();
  return (
    <div style={{ width: w, height: w * 2.0, borderRadius: w * 0.13, background: "#050505", padding: 16, boxShadow: `0 50px 100px -30px rgba(0,0,0,0.9), 0 0 80px ${C.glow}`,
      border: "3px solid #2A2522", transform: `rotate(${tilt + Math.sin(t * 1.3) * 1.5}deg) translateY(${Math.sin(t * 1.7) * 8}px)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.1, overflow: "hidden", background: "#16120F", position: "relative" }}>{children}</div>
    </div>
  );
};

const Card: React.FC<{ y: number; i: number }> = ({ y, i }) => {
  const hues = ["#3A2E26", "#2E2A33", "#26332E", "#33302A"];
  return (
    <div style={{ position: "absolute", left: 18, right: 18, top: y, height: 250, borderRadius: 22, background: hues[i % 4], padding: 18 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ width: 46, height: 46, borderRadius: 23, background: i % 2 ? C.primary : "#8A7D70" }} />
        <div style={{ width: 160, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.25)" }} />
      </div>
      <div style={{ marginTop: 18, height: 140, borderRadius: 14, background: "rgba(255,255,255,0.07)" }} />
    </div>
  );
};

const S1: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const pull = interpolate(t, [at + 1.2, at + 1.8, at + 2.2], [0, 140, 0], { ...clamp, easing: theme.ease.inOut });
  const sym = ["🍒", "⭐", "💬", "❤️", "🔔", "🍋"];
  const reel = (k: number) => {
    const stop = at + 3.0 + k * 0.5;
    const v = t < stop ? (t - at) * 14 + k * 2 : Math.floor((stop - at) * 14 + k * 2);
    return sym[Math.floor(v) % sym.length];
  };
  return (
    <Phone>
      <div style={{ position: "absolute", top: 20 + pull * 0.3, left: 0, right: 0, textAlign: "center", fontSize: 44, opacity: pull / 140 }}>⟳</div>
      <div style={{ position: "absolute", top: 90 + pull, left: 0, right: 0 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 40 }}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ width: 110, height: 140, borderRadius: 20, background: "#F4E9DA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70 }}>{reel(k)}</div>
          ))}
        </div>
        <div style={{ marginTop: 40, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, color: C.primary }}>puxa… e torce</div>
        <div style={{ position: "relative", height: 400 }}><Card y={30} i={1} /></div>
      </div>
    </Phone>
  );
};

const S2: React.FC = () => {
  const { t } = useT();
  const off = (t * 520) % 290;
  return (
    <Phone>
      {Array.from({ length: 6 }).map((_, i) => <Card key={i} y={i * 290 - off - 100} i={i + Math.floor(t * 520 / 290)} />)}
      <div style={{ position: "absolute", right: 6, top: 40, width: 8, height: 120, borderRadius: 4, background: "rgba(255,255,255,0.35)" }} />
      <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 150, color: C.primary,
        textShadow: `0 0 40px ${C.glow}` }}>∞</div>
    </Phone>
  );
};

const S3: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const cyc = 2.2;
  const k = Math.max(0, t - at);
  const ph = (k % cyc) / cyc;
  const n = 3 - Math.floor(ph * 3);
  const ep = Math.floor(k / cyc) + 1;
  return (
    <Phone>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, ${["#4A2A1A", "#1A2A4A", "#2A4A2A", "#4A1A3A"][ep % 4]}, #0A0808 75%)` }} />
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 52, color: "#fff" }}>Vídeo {ep}</div>
      <svg width={408} height={400} style={{ position: "absolute", top: 230, left: 0 }}>
        <circle cx={204} cy={200} r={120} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={16} />
        <circle cx={204} cy={200} r={120} fill="none" stroke={C.primary} strokeWidth={16} strokeDasharray={754} strokeDashoffset={754 * (1 - ph)} transform="rotate(-90 204 200)" strokeLinecap="round" />
        <text x={204} y={232} textAnchor="middle" fontFamily="Outfit" fontWeight={900} fontSize={110} fill="#fff">{n}</text>
      </svg>
      <div style={{ position: "absolute", bottom: 120, left: 0, right: 0, textAlign: "center", fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 34, color: C.textDim }}>Próximo começa em…</div>
    </Phone>
  );
};

const S4: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const n = Math.min(12, Math.max(1, Math.floor((t - at) * 3)));
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(t * 9));
  return (
    <Phone>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 100px)", gap: 30, padding: "70px 32px" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ width: 100, height: 100, borderRadius: 26, background: i === 4 ? C.primary : "rgba(255,255,255,0.1)", position: "relative" }}>
            {i === 4 && (
              <div style={{ position: "absolute", top: -22, right: -22, minWidth: 64, height: 64, borderRadius: 32, background: RED, color: "#fff", display: "flex", alignItems: "center",
                justifyContent: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 36, transform: `scale(${pulse})`, boxShadow: `0 0 30px ${RED}` }}>{n > 9 ? "9+" : n}</div>
            )}
          </div>
        ))}
      </div>
    </Phone>
  );
};

const S5: React.FC<{ at: number; at2: number }> = ({ at, at2 }) => {
  const { t } = useT();
  const days = Math.floor(interpolate(t, [at + 0.5, at + 2.5], [1, 127], { ...clamp, easing: theme.ease.out }));
  const sc = ramp(t, at2 + 2.0, at2 + 3.2, theme.ease.out);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ fontSize: 170, transform: `scale(${1 + 0.06 * Math.sin(t * 7)})`, filter: `drop-shadow(0 0 40px ${C.primary})` }}>🔥</div>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 130, color: C.text }}>{days} <span style={{ color: C.primary }}>dias</span></div>
      <svg width={760} height={330} style={{ opacity: sc }}>
        <g transform={`rotate(${14 * sc} 380 90)`}>
          <rect x={60} y={84} width={640} height={12} rx={6} fill="#C9BBA8" />
          <rect x={70} y={96} width={200} height={110} rx={18} fill="rgba(255,255,255,0.12)" />
          <text x={170} y={165} textAnchor="middle" fontFamily="Outfit" fontWeight={900} fontSize={44} fill={C.textDim}>ganhar</text>
          <rect x={490} y={96} width={200} height={150} rx={18} fill={RED} />
          <text x={590} y={160} textAnchor="middle" fontFamily="Outfit" fontWeight={900} fontSize={44} fill="#fff">perder</text>
          <text x={590} y={215} textAnchor="middle" fontFamily="Outfit" fontWeight={900} fontSize={46} fill="#fff">×2</text>
        </g>
        <rect x={372} y={90} width={16} height={230} fill="#8A7D70" />
      </svg>
    </div>
  );
};

const Map: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>
      {ITEMS.map((s, i) => {
        const st = sceneStart(s);
        const active = t >= st - 0.05 && t < (i < 4 ? sceneStart(ITEMS[i + 1]) : sceneStart("end"));
        const done = t >= (i < 4 ? sceneStart(ITEMS[i + 1]) : sceneStart("end")) - 0.05;
        const pop = useSpringAt(i < 4 ? sceneStart(ITEMS[i + 1]) : sceneStart("end"), "bouncy");
        return (
          <div key={s} style={{ width: 150, height: 92, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, color: done ? "#1A0E05" : active ? C.primary : C.textDim,
            background: done ? C.primary : "rgba(255,255,255,0.06)", border: `4px solid ${active || done ? C.primary : "rgba(255,255,255,0.12)"}`,
            transform: `scale(${active ? 1.1 : done ? 0.9 + 0.1 * pop : 1})`, boxShadow: active ? `0 0 40px ${C.glow}` : "none" }}>
            {`0${i + 1}`}{done ? " ✓" : ""}
          </div>
        );
      })}
    </div>
  );
};

export const Truques: React.FC = () => {
  const { t } = useT();
  const flash = ITEMS.reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.06, sceneStart(s), sceneStart(s) + 0.25], [0, 0.12, 0], clamp)), 0);
  const st = ITEMS.map((s) => sceneStart(s));
  // continuous camera slide between stations, arriving on the keyword onset
  const idx = interpolate(t, st.flatMap((x, i) => [x - 0.35, x]).slice(1), st.flatMap((_, i) => [i, i]).slice(0, -1), { ...clamp, easing: theme.ease.inOut });
  const inTrip = t >= st[0] - 0.35 && t < sceneStart("end");
  const tripP = useSpringAt(st[0] - 0.4);
  const mapP = useSpringAt(segOf("hook", 1).start + 1.6);
  const hookOut = ramp(t, st[0] - 0.4, st[0]);
  const endP = useSpringAt(sceneStart("end"));
  const ctaP = useSpringAt(sceneStart("cta"));
  const ctaBtn = [0, 1, 2, 3, 4, 5].map((n) => useSpringAt(sceneStart("cta") + 0.6 + n * 0.08, "bouncy"));
  const five = useSpringAt(segOf("hook", 1).start + 2.2, "bouncy");
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      {t < st[0] && (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, opacity: 1 - hookOut }}>
          <Big text="Você não é fraco." at={-1} size={130} hero="fraco." />
          <div style={{ marginTop: 40, position: "relative" }}>
            <Phone w={380} tilt={-4}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 200,
                transform: `translateY(${Math.sin(t * 5) * 20}px)` }}>🪝</div>
            </Phone>
            <div style={{ position: "absolute", right: -170, top: 120, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 240, color: C.primary,
              transform: `scale(${five}) rotate(8deg)`, opacity: five, textShadow: `0 0 60px ${C.glow}` }}>5</div>
          </div>
        </AbsoluteFill>
      )}

      <Map p={sceneStart("end") > t ? mapP : 1} />

      {inTrip && (
        <AbsoluteFill style={{ opacity: tripP }}>
          <div style={{ position: "absolute", top: 290, left: 0, width: 1080 * 5, height: 1100, display: "flex", transform: `translateX(${-idx * 1080}px)` }}>
            {[<S1 at={st[0]} />, <S2 />, <S3 at={st[2]} />, <S4 at={st[3]} />, <S5 at={st[4]} at2={segOf("t5", 1).start} />].map((el, i) => (
              <div key={i} style={{ width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
                <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 72, color: C.text, textAlign: "center", lineHeight: 1.0, whiteSpace: "pre-line",
                  height: 150, display: "flex", alignItems: "center" }}>{LABELS[i]}</div>
                <div style={{ transform: "scale(0.88)", transformOrigin: "top center" }}>{el}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {t >= sceneStart("end") - 0.1 && t < sceneStart("cta") && (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 520, opacity: endP }}>
          <Big text="Não era fraqueza." at={sceneStart("end")} size={120} />
          <Big text="Era design." at={sceneStart("end") + 0.9} size={170} hero="design." />
        </AbsoluteFill>
      )}

      {t >= sceneStart("cta") - 0.1 && (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 400, opacity: ctaP }}>
          <Big text="Quantos você já tinha percebido?" at={sceneStart("cta")} size={100} hero="percebido?" />
          <div style={{ display: "flex", gap: 18, marginTop: 50 }}>
            {[0, 1, 2, 3, 4, 5].map((n) => {
              const p = ctaBtn[n];
              return <div key={n} style={{ width: 120, height: 120, borderRadius: 28, background: n === 5 ? C.primary : "rgba(255,255,255,0.08)", border: `4px solid ${C.primary}`,
                display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 64,
                color: n === 5 ? "#1A0E05" : C.text, transform: `scale(${p})` }}>{n}</div>;
            })}
          </div>
          <div style={{ marginTop: 30, fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 52, color: C.textDim }}>comenta de 0 a 5</div>
        </AbsoluteFill>
      )}

      <Captions />
      <Grade />
      <AbsoluteFill style={{ background: "#FFE9D6", opacity: flash, pointerEvents: "none" }} />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};
