import React from "react";
import { INK, shade } from "../style";

const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };
/** Back of a pilot's head and shoulders in the seat. reach 0..1 lifts the inner arm to the switches. */
export const PilotBack: React.FC<{ x: number; y: number; s?: number; hair: string; skin: string; flip?: boolean; reach?: number }> = ({ x, y, s = 1, hair, skin, flip, reach = 0 }) => {
  const hx = 60 + 110 * reach, hy = 210 - 250 * reach;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M 100 180 Q 170 200 182 330 L 190 520 L 60 520 Z" fill="#22345e" {...st} />
      <path d={`M 126 230 Q ${190 + 20 * reach} ${250 - 60 * reach} ${hx + 70} ${hy}`} fill="none" stroke={INK} strokeWidth={62} strokeLinecap="round" />
      <path d={`M 126 230 Q ${190 + 20 * reach} ${250 - 60 * reach} ${hx + 70} ${hy}`} fill="none" stroke="#22345e" strokeWidth={48} strokeLinecap="round" />
      <circle cx={hx + 74} cy={hy - 12} r={30} fill={skin} {...st} />
      <path d="M -150 520 L -140 250 Q -130 170 -60 160 L 60 160 Q 130 170 140 250 L 150 520 Z" fill="#22345e" {...st} />
      <path d="M -46 118 L 46 118 L 50 172 L -50 172 Z" fill={skin} {...st} />
      {[-1, 1].map((k) => <ellipse key={k} cx={k * 96} cy={40} rx={18} ry={26} fill={skin} {...st} />)}
      <path d="M -96 36 Q -100 -84 0 -84 Q 100 -84 96 36 Q 90 132 0 134 Q -90 132 -96 36 Z" fill={hair} {...st} />
      <path d="M -108 40 Q -112 -104 0 -104 Q 112 -104 108 40" fill="none" stroke={INK} strokeWidth={24} /><path d="M -108 40 Q -112 -104 0 -104 Q 112 -104 108 40" fill="none" stroke="#5a636e" strokeWidth={11} />
      {[-1, 1].map((k) => <rect key={k} x={k * 104 - 22} y={14} width={44} height={66} rx={18} fill="#2b2b30" {...st} />)}
      <path d="M -150 270 L -104 270 Q -84 200 0 200 Q 84 200 104 270 L 150 270 L 158 540 L -158 540 Z" fill="#59626d" {...st} />
    </g>
  );
};

/** Panel, windscreen frame and overhead switches, seen from the jump seat. power 1 = lit, 0 = dead. */
export const CockpitFrame: React.FC<{ power: number; flick?: number; t: number }> = ({ power, flick = -1, t }) => {
  const lit = (c: string) => (power > 0.5 ? c : "#2b3138");
  return (
    <g>
      <path fillRule="evenodd" d="M -20 -20 H 1100 V 1940 H -20 Z M 90 470 Q 90 440 124 436 L 500 404 L 500 800 L 96 826 Z M 548 404 L 926 436 Q 960 440 960 470 L 954 826 L 548 800 Z" fill="#46505c" {...st} />
      <path d="M 200 240 L 850 240 L 820 384 L 230 384 Z" fill="#363e48" {...st} />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${280 + i * 82} 312)`}>
          <rect x={-22} y={-42} width={44} height={84} rx={8} fill="#20262d" stroke={INK} strokeWidth={4} />
          <rect x={-10} y={i === 3 && flick > 0.5 ? -34 : 4} width={20} height={30} rx={5} fill="#c9ccd0" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-58} r={8} fill={i === 3 ? lit("#ee7b35") : lit("#7ed36a")} />
        </g>
      ))}
      <path d="M 40 850 Q 540 770 1040 850 L 1040 1190 L 40 1190 Z" fill="#59626d" {...st} />
      {[150, 330, 720, 900].map((x, i) => (
        <g key={x}>
          <rect x={x - 78} y={880} width={156} height={156} rx={14} fill={power > 0.5 ? "#12212b" : "#0c1014"} {...st} />
          {power > 0.5 && (i % 2 ? (
            <g><path d={`M ${x - 66} ${958 + Math.sin(t * 2) * 8} L ${x + 66} ${952 - Math.sin(t * 2) * 8} L ${x + 66} 1024 L ${x - 66} 1024 Z`} fill="#8a6a42" /><path d={`M ${x - 66} 892 H ${x + 66} V ${952 - Math.sin(t * 2) * 8} L ${x - 66} ${958 + Math.sin(t * 2) * 8} Z`} fill="#5aa6cf" /><path d={`M ${x - 40} 958 H ${x - 12} M ${x + 12} 958 H ${x + 40}`} stroke="#f4c430" strokeWidth={7} /></g>
          ) : (
            <g><circle cx={x} cy={958} r={54} fill="none" stroke="#7ed36a" strokeWidth={5} /><path d={`M ${x} 958 L ${x + Math.cos(t * 1.4) * 44} ${958 + Math.sin(t * 1.4) * 44}`} stroke="#7ed36a" strokeWidth={6} /></g>
          ))}
        </g>
      ))}
      {[478, 572].map((x) => (
        <g key={x}><circle cx={x} cy={940} r={42} fill="#20262d" {...st} /><path d={`M ${x} 940 L ${x - 24} 966`} stroke={power > 0.5 ? "#d9443a" : "#59626d"} strokeWidth={7} strokeLinecap="round" /></g>
      ))}
    </g>
  );
};

/** Turbofan cut open, intake on the left. spin 1 = running, 0 = stopped. */
export const EngineCut: React.FC<{ x: number; y: number; s?: number; t: number; spin: number }> = ({ x, y, s = 1, t, spin }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -270 -230 Q -300 -240 -300 -200 L -300 200 Q -300 240 -270 230 L 120 190 Q 250 160 270 90 L 270 -90 Q 250 -160 120 -190 Z" fill="#dfe4e8" {...st} />
    <path d="M -262 -186 L 110 -150 Q 210 -130 226 -70 L 226 70 Q 210 130 110 150 L -262 186 Z" fill="#33404c" {...st} />
    <path d="M -100 -70 L 120 -92 L 214 -40 L 214 40 L 120 92 L -100 70 Z" fill="#6f7884" {...st} />
    {[-70, -20, 30].map((k, i) => <rect key={k} x={k} y={-84 + i * 4} width={22} height={168 - i * 8} rx={5} fill="#c9ccd0" stroke={INK} strokeWidth={5} />)}
    <ellipse cx={98} cy={0} rx={34} ry={58} fill={spin > 0.35 ? "#ee7b35" : "#3b3f46"} {...st} />
    {spin > 0.35 && <ellipse cx={98} cy={0} rx={18} ry={34} fill="#f4c430" />}
    {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 + t * 7 * spin; return <path key={i} d={`M -190 0 L ${-190 + Math.cos(a) * 34 - 6} ${Math.sin(a) * 170} L ${-190 + Math.cos(a + 0.24) * 34 + 10} ${Math.sin(a + 0.24) * 170} Z`} fill={i % 2 ? "#aab3bc" : "#c9ccd0"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
    <path d="M -190 -44 Q -262 -30 -266 0 Q -262 30 -190 44 Z" fill="#8a939e" {...st} />
    {Array.from({ length: 12 }, (_, i) => { const u = (t * 1.3 + i / 12) % 1; return <circle key={i} cx={-520 + u * 420} cy={(((i * 67) % 300) - 150) * (1 - u * 0.4)} r={13 + (i % 3) * 5} fill="#f2f8fb" stroke={INK} strokeWidth={4} opacity={u > 0.9 ? (1 - u) * 10 : 1} />; })}
    <path d="M -300 -200 L -300 200" stroke={shade("#dfe4e8", 1.6)} strokeWidth={16} strokeLinecap="round" />
  </g>
);
