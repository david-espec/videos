import React from "react";

export type Look = { shirt: string; pants: string; hair: string; skin: string; h: number };
export const A: Look = { shirt: "#C8553D", pants: "#2F4A6B", hair: "#2B1D14", skin: "#E8BE98", h: 1.0 };
export const B: Look = { shirt: "#3D8C6E", pants: "#9C8A6A", hair: "#D9B36C", skin: "#F0C9A6", h: 0.93 };
export const SUBJ: Look = { shirt: "#7A7F8C", pants: "#3A3A44", hair: "#4A3020", skin: "#C99572", h: 0.97 };
const CARRIER: Look = { shirt: "#5A5148", pants: "#34302B", hair: "#222", skin: "#D7A882", h: 1.0 };

export const Human: React.FC<{ x: number; y: number; s?: number; look: Look; dir?: number; point?: number; talk?: number; walk?: number; opacity?: number }> =
  ({ x, y, s = 1, look, dir = 1, point = 0, talk = 0, walk }) => {
    const sw = walk !== undefined ? Math.sin(walk) * 18 : 0;
    const k = s * look.h;
    const arm = -20 - point * 70;
    return (
      <g transform={`translate(${x},${y}) scale(${k * dir},${k})`}>
        <line x1={-14} y1={-200} x2={-18 - sw} y2={-4} stroke={look.pants} strokeWidth={30} strokeLinecap="round" />
        <line x1={14} y1={-200} x2={18 + sw} y2={-4} stroke={look.pants} strokeWidth={30} strokeLinecap="round" />
        <rect x={-58} y={-430} width={116} height={250} rx={48} fill={look.shirt} />
        <g transform={`rotate(${arm} 40 -400)`}>
          <rect x={30} y={-410} width={30} height={170} rx={15} fill={look.shirt} />
          <circle cx={45} cy={-238} r={15} fill={look.skin} />
        </g>
        <rect x={-14} y={-458} width={28} height={34} rx={10} fill={look.skin} />
        <circle cx={0} cy={-500} r={46} fill={look.skin} />
        <path d="M-47 -505 a 47 47 0 0 1 94 0 q -40 -14 -94 0 z" fill={look.hair} />
        <circle cx={22} cy={-502} r={5} fill="#1a1a1a" />
        <ellipse cx={30} cy={-474} rx={9} ry={2 + talk * 6} fill="#5a2a1a" />
      </g>
    );
  };

