import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { theme } from "./theme";
import {
  C, clamp, ramp, sceneStart, segOf, SCENES, useT, useSpringAt, BgMesh, Grade, Grain, Vignette,
  Pill, Big, SceneBox, Captions, VoteButtons,
} from "./kit";
import { Human, Look } from "./chars";

const WAITER: Look = { shirt: "#F2EDE4", pants: "#1E1E22", hair: "#3A2A1E", skin: "#E3B48E", h: 1.0 };
const RED = "#E5533D";
const GREEN = "#5DBB7A";
const DISHES = ["2x Schnitzel", "1x Sopa", "3x Cerveja", "1x Strudel", "2x Batatas", "1x Café"];

const Receipt: React.FC<{ lines: number; paid: number; w?: number }> = ({ lines, paid, w = 520 }) => {
  return (
    <div style={{ position: "relative", width: w, padding: "34px 40px", background: "#F4EEDF", borderRadius: 10, boxShadow: "0 40px 80px -20px rgba(0,0,0,0.8)",
      transform: "rotate(-2deg)" }}>
      <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, color: "#2a2018", marginBottom: 14, letterSpacing: "0.08em" }}>MESA 7</div>
      {DISHES.map((d, i) => {
        const o = clamp01(lines - i);
        return (
          <div key={d} style={{ fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 40, color: "#3a2e24", opacity: o * (1 - 0.85 * paid),
            filter: `blur(${paid * 6}px)`, transform: `translateX(${(1 - o) * 30}px)`, lineHeight: 1.45, borderBottom: "2px dashed #cbbfa8" }}>{d}</div>
        );
      })}
      <div style={{ position: "absolute", top: "40%", left: "50%", transform: `translate(-50%,-50%) rotate(-14deg) scale(${2 - paid})`, opacity: paid, padding: "10px 40px",
        border: `10px solid ${RED}`, color: RED, borderRadius: 18, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 120 }}>PAGO</div>
    </div>
  );
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const Bubble: React.FC<{ text: string; x: number; y: number; p: number; gone: number }> = ({ text, x, y, p, gone }) => {
  const { t } = useT();
  const s = p * (1 - gone);
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin(t * 2 + x) * 8, transform: `translate(-50%,-50%) scale(${s})`, opacity: s, padding: "14px 26px",
      borderRadius: 26, background: "rgba(255,255,255,0.92)", color: "#2a2018", fontFamily: theme.fonts.display, fontWeight: 800, fontSize: 40, whiteSpace: "nowrap",
      boxShadow: "0 18px 40px -12px rgba(0,0,0,0.7)" }}>{text}</div>
  );
};

const TaskCard: React.FC<{ i: number; at: number; cut: boolean; cutAt: number }> = ({ i, at, cut, cutAt }) => {
  const { t } = useT();
  const p = useSpringAt(at + i * 0.12);
  const prog = cut ? Math.min(ramp(t, at + 0.3, at + 2.6), 0.5 + 0 * t) : ramp(t, at + 0.3, at + 2.6);
  const done = !cut && t > cutAt + 0.6;
  const stopped = cut && t > cutAt;
  const mark = useSpringAt(cutAt + (cut ? 0 : 0.6) + i * 0.05, "bouncy");
  const icons = ["🧩", "✏️", "🧮", "🔤", "🎨", "📦"];
  return (
    <div style={{ width: 280, height: 230, borderRadius: 28, background: "rgba(255,255,255,0.06)", border: `3px solid ${stopped ? RED : done ? GREEN : "rgba(255,255,255,0.15)"}`,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, position: "relative" }}>
      <div style={{ fontSize: 80 }}>{icons[i]}</div>
      <div style={{ width: 200, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", background: stopped ? RED : done ? GREEN : C.primary }} />
      </div>
      {(stopped || done) && (
        <div style={{ position: "absolute", top: -22, right: -22, width: 76, height: 76, borderRadius: 38, background: stopped ? RED : GREEN, color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 44, transform: `scale(${mark})` }}>
          {stopped ? "❚❚" : "✓"}
        </div>
      )}
    </div>
  );
};

const Bars: React.FC<{ at: number }> = ({ at }) => {
  const { t } = useT();
  const data = [{ l: "Concluídas", v: 0.42, c: GREEN }, { l: "Interrompidas", v: 0.82, c: RED }];
  return (
    <div style={{ display: "flex", gap: 90, alignItems: "flex-end", height: 520 }}>
      {data.map((d, i) => {
        const p = ramp(t, at + i * 0.6, at + 1.3 + i * 0.6, theme.ease.out);
        return (
          <div key={d.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <div style={{ width: 230, height: 440 * d.v * p, borderRadius: "26px 26px 8px 8px", background: `linear-gradient(${d.c}, ${d.c}AA)` }} />
            <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 50, color: d.c }}>{d.l}</div>
          </div>
        );
      })}
    </div>
  );
};

const Screen: React.FC<{ p: number }> = ({ p }) => {
  const { t } = useT();
  return (
    <div style={{ width: 820, padding: 22, borderRadius: 34, background: "#121418", border: "6px solid #2E323A", opacity: p, transform: `scale(${0.85 + 0.15 * p})`,
      boxShadow: "0 40px 80px -20px rgba(0,0,0,0.8)" }}>
      <div style={{ height: 420, borderRadius: 18, background: "radial-gradient(circle at 50% 40%, #3A2A3E, #0C0A10 80%)", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 20 }}>
        <div style={{ fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 96, color: "#fff", letterSpacing: "0.06em", opacity: 0.75 + 0.25 * Math.sin(t * 4) }}>CONTINUA…</div>
        <div style={{ fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 36, color: C.textDim }}>Próximo episódio em 5</div>
      </div>
      <div style={{ marginTop: 18, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.12)" }}>
        <div style={{ width: "97%", height: "100%", borderRadius: 7, background: RED }} />
      </div>
    </div>
  );
};

export const Zeig: React.FC = () => {
  const { t } = useT();
  const flash = SCENES.slice(1).reduce((m, s) => Math.max(m, interpolate(t, [sceneStart(s) - 0.08, sceneStart(s) + 0.02, sceneStart(s) + 0.3], [0, 0.16, 0], clamp)), 0);
  const hookLines = ramp(t, -0.7, 1.2) * 6;
  const hookPaid = useSpringAt(segOf("hook", 1).start + 0.9, "bouncy");
  const su = sceneStart("setup"), su1 = segOf("setup", 1).start;
  const wp = useSpringAt(su);
  const bub = DISHES.map((_, i) => useSpringAt(su + 0.6 + i * 0.45, "bouncy"));
  const gone = ramp(t, su1 + 1.2, su1 + 1.8);
  const st1 = segOf("study", 1).start;
  const cutAt = st1 + 2.6;
  const tvp = useSpringAt(segOf("twist", 1).start - 0.1);
  const loop = useSpringAt(sceneStart("twist") + 0.2);
  const pos = [[230, 140], [850, 140], [200, 320], [880, 320], [230, 500], [870, 500]];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mix_music.wav")} />
      <BgMesh />

      <SceneBox name="hook" top={220}>
        <Pill at={-0.9}>HISTÓRIA REAL</Pill>
        <Big text="Ele lembrava de tudo" at={-0.9} size={112} hero="tudo" />
        <div style={{ marginTop: 50 }}><Receipt lines={hookLines} paid={hookPaid} /></div>
      </SceneBox>

      <SceneBox name="setup" top={230}>
        <Pill at={su}>BERLIM · ANOS 20</Pill>
        <div style={{ position: "relative", width: 1080, height: 980 }}>
          <svg width={1080} height={980} style={{ opacity: wp }}>
            <Human x={540} y={960} s={1.15} look={WAITER} point={0} talk={0} />
          </svg>
          {DISHES.map((d, i) => <Bubble key={d} text={d} x={pos[i][0]} y={pos[i][1]} p={bub[i]} gone={gone} />)}
          <div style={{ position: "absolute", left: 540, top: 150, transform: `translate(-50%,-50%) scale(${gone})`, opacity: gone, fontSize: 200 }}>❓</div>
        </div>
      </SceneBox>

      <SceneBox name="study" top={230}>
        <Pill at={sceneStart("study")}>O EXPERIMENTO</Pill>
        <Big text="Tarefas simples" at={sceneStart("study") + 0.1} size={100} hero="simples" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 280px)", gap: 40, marginTop: 50 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <TaskCard key={i} i={i} at={st1 - 0.6} cut={i % 2 === 1} cutAt={cutAt} />)}
        </div>
      </SceneBox>

      <SceneBox name="result" top={240}>
        <Pill at={sceneStart("result")}>O QUE ELES LEMBRAVAM</Pill>
        <div style={{ marginTop: 50 }}><Bars at={sceneStart("result") + 1.6} /></div>
        <div style={{ marginTop: 20, fontFamily: theme.fonts.display, fontWeight: 900, fontSize: 90, color: RED, opacity: ramp(t, sceneStart("result") + 3.2, sceneStart("result") + 3.7) }}>quase 2x</div>
      </SceneBox>

      <SceneBox name="twist" top={250}>
        <Big text="O cérebro não larga" at={sceneStart("twist")} size={104} hero="não larga" />
        <div style={{ fontSize: 150, marginTop: 10, transform: `rotate(${t * 140}deg) scale(${loop})`, opacity: segOf("twist", 1).start > t ? loop : 1 - tvp }}>🔄</div>
        <div style={{ marginTop: -150 }}><Screen p={tvp} /></div>
      </SceneBox>

      <SceneBox name="name" top={460}>
        <Pill at={sceneStart("name")}>NOME CIENTÍFICO</Pill>
        <Big text="Efeito Zeigarnik" at={sceneStart("name") + 0.1} size={150} hero="Zeigarnik" />
        <Big text="Bluma Zeigarnik, 1927" at={sceneStart("name") + 1.0} size={52} color={C.textDim} />
      </SceneBox>

      <SceneBox name="cta" top={380}>
        <Big text="Você consegue parar no meio de uma série?" at={sceneStart("cta")} size={96} hero="parar" />
        <div style={{ height: 20 }} />
        <VoteButtons at={sceneStart("cta") + 0.5} />
        <div style={{ marginTop: 34, fontFamily: theme.fonts.body, fontWeight: 500, fontSize: 30, color: C.textDim, textAlign: "center", opacity: ramp(t, sceneStart("cta") + 0.8, sceneStart("cta") + 1.4) }}>
          Fonte: Zeigarnik (1927), Psychologische Forschung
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
