import React from "react";
import { FONT } from "../../core";
import { Shape, Stroke, oval } from "../../tv/ink";
import { shade } from "../style";

const PAPER = "#f3dfae", PAPER_SH = "#dcc186", FADED = "#8a5a3c";

/** A small hand holding the edge from below. The thumb is drawn apart, over the paper. */
const Sleeve: React.FC<{ sleeve: string; skin: string }> = ({ sleeve, skin }) => (
  <>
    <Shape d="M-420 1500L-120 250Q-60 210 10 250L-40 1500Z" fill={sleeve} shade={shade(sleeve, 0.86)} dx={-24} dy={0} w={7} />
    <Shape d="M-134 262Q-56 206 26 262L18 306Q-56 262 -128 306Z" fill={sleeve} shade={shade(sleeve, 0.86)} dx={-10} dy={-6} w={6} />
    <Shape d="M-108 250Q-124 120 -50 96Q34 100 20 250Q-44 214 -108 250Z" fill={skin} shade={shade(skin, 0.88)} dx={-14} dy={-6} w={6} />
  </>
);
const Thumb: React.FC<{ skin: string }> = ({ skin }) => (
  <Shape d="M-70 196Q-84 128 -30 72Q0 48 20 74Q34 104 4 136Q-10 160 -8 200Q-40 222 -70 196Z" fill={skin} shade={shade(skin, 0.88)} dx={-10} dy={-5} w={6} />
);

/** Close-up of an old ticket held in two hands, 700 x 380 around (x, y). mark 0..1 draws a red ring around the date. */
export const HeldTicket: React.FC<{
  x: number; y: number; s?: number; rot?: number; title: string; date: string; note?: string; mark?: number; sleeve?: string; skin?: string;
}> = ({ x, y, s = 1, rot = 0, title, date, note, mark = 0, sleeve = "#f6cf57", skin = "#f9d0a8" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <g transform="translate(-250 60)"><Sleeve sleeve={sleeve} skin={skin} /></g>
    <g transform="translate(250 60) scale(-1 1)"><Sleeve sleeve={sleeve} skin={skin} /></g>
    <Shape d="M-350 -190H350V-60Q314 -50 314 -14Q314 22 350 32V190H196L176 176L150 190H-350V32Q-314 22 -314 -14Q-314 -50 -350 -60Z" fill={PAPER} shade={PAPER_SH} dx={-14} dy={-12} w={7} />
    <path d={oval(214, 118, 70, 40) + oval(-240, -128, 54, 30)} fill="#c99f5e" opacity={0.28} />
    <Stroke w={3} color="#c9a868" d="M-120 -186L-108 -60L-124 60L-112 186M-346 100L-200 92" />
    <Stroke w={4} color={FADED} d="M-286 -160H286V160H-286Z" />
    <text y={-88} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={58} fill={FADED}>{title}</text>
    <Stroke w={3} color={FADED} d="M-240 -62H240" />
    <text y={48} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={80} fill="#5a3220">{date}</text>
    {note && <text y={130} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={40} fill={FADED}>{note}</text>}
    {mark > 0 && (
      <path d="M-268 24C-280 -50 -100 -54 40 -52C190 -50 284 -30 274 24C262 82 60 76 -70 74C-200 72 -272 66 -264 6" fill="none" stroke="#c9433c" strokeWidth={8} strokeLinecap="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mark} />
    )}
    <g transform="translate(-250 60)"><Thumb skin={skin} /></g>
    <g transform="translate(250 60) scale(-1 1)"><Thumb skin={skin} /></g>
  </g>
);
