import React from 'react';
import {useCurrentFrame} from 'remotion';
import {svgStr} from '../ep02/props2';
import {BG} from '../ep01/sets';

const O = '#262421';
const W = '#fbfaf5';
const SNOW = '#f2f6fa';

/* ===================================== ШКОЛЬНЫЙ ЗАЛ ===================================== */
/** сцена с занавесом, гирляндой и растяжкой; stageY — уровень пола сцены */
export const SchoolHall: React.FC<{stageY?: number; blur?: number; lights?: boolean}> = ({stageY = 1380, blur = 0, lights = true}) => {
  const f = useCurrentFrame();
  return (<BG blur={blur}>
    <rect width="1080" height="1920" fill="#3a2f4a" />
    <rect x="0" y="0" width="1080" height={stageY} fill="#5a2a3a" />
    {/* задник сцены */}
    <rect x="120" y="180" width="840" height={stageY - 180} fill="#2a2440" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={140 + ((i * 97) % 800)} cy={220 + ((i * 53) % (stageY - 300))} r={2 + (i % 3)} fill="#fff" opacity={0.25 + 0.3 * Math.abs(Math.sin(f / 10 + i))} />)}
    {/* занавес */}
    {[-1, 1].map((s) => <g key={s}>
      <path d={s < 0 ? `M0 0 H200 Q150 ${stageY * 0.5} 200 ${stageY} H0 Z` : `M1080 0 H880 Q930 ${stageY * 0.5} 880 ${stageY} H1080 Z`} fill="#b8262e" stroke={O} strokeWidth="8" />
      {[0, 1, 2, 3].map((k) => <path key={k} d={s < 0 ? `M${30 + k * 44} 0 Q${10 + k * 40} ${stageY * 0.5} ${30 + k * 44} ${stageY}` : `M${1050 - k * 44} 0 Q${1070 - k * 40} ${stageY * 0.5} ${1050 - k * 44} ${stageY}`} fill="none" stroke="#8a1a22" strokeWidth="6" />)}
    </g>)}
    <path d="M0 0 H1080 V120 Q540 180 0 120 Z" fill="#b8262e" stroke={O} strokeWidth="8" />
    {/* растяжка */}
    <g transform="translate(540,250) rotate(-1)"><rect x="-330" y="-50" width="660" height="100" rx="12" fill={W} stroke={O} strokeWidth="7" />
      <text x="0" y="22" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="62" fill="#c23b3b">WINTER CONCERT</text></g>
    {/* гирлянда */}
    <path d="M140 360 Q540 440 940 360" fill="none" stroke="#2a3a2a" strokeWidth="5" />
    {lights ? Array.from({length: 13}).map((_, i) => { const t = i / 12; const x = 140 + t * 800; const y = 360 + Math.sin(Math.PI * t) * 60; const c = ['#ffd23f', '#e2405a', '#4fc36a', '#5aa8ff'][i % 4];
      return <circle key={i} cx={x} cy={y + 14} r="11" fill={c} stroke={O} strokeWidth="3" opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 6 + i))} />; }) : null}
    {/* пол сцены */}
    <rect x="0" y={stageY} width="1080" height="70" fill="#8a5a34" stroke={O} strokeWidth="8" />
    {Array.from({length: 11}).map((_, i) => <line key={i} x1={i * 100} y1={stageY + 6} x2={i * 100 - 20} y2={stageY + 64} stroke="#6a4226" strokeWidth="4" />)}
    <rect x="0" y={stageY + 70} width="1080" height={1920 - stageY - 70} fill="#2a2333" />
  </BG>);
};
/** ряды стульев и затылков зрителей спереди (для кадров «из зала») */
export const AudienceRow: React.FC<{y: number; n?: number; s?: number; seed?: number}> = ({y, n = 6, s = 1, seed = 0}) => (
  <g>{Array.from({length: n}).map((_, i) => { const x = (i + 0.5) * (1080 / n) + ((seed * 37) % 40) - 20; const hc = ['#2a1a10', '#d8b070', '#6a3a1a', '#1a1a1a', '#b85a2a', '#cfcac2'][(i + seed) % 6];
    return (<g key={i} transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="6"><rect x="-70" y="40" width="140" height="160" rx="16" fill="#44405a" /><ellipse cx="0" cy="-10" rx="62" ry="70" fill={hc} /><path d="M-90 200 Q-90 80 0 70 Q90 80 90 200 Z" fill={['#4a6a8a', '#8a4a4a', '#4a7a5a', '#7a6a4a'][(i + seed) % 4]} /></g>); })}</g>
);
/** микрофон на стойке */
export const MicStand: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => (
  <g stroke={O} strokeLinejoin="round"><ellipse cx={x} cy={y} rx="60" ry="14" fill="#2a2d33" strokeWidth="5" /><rect x={x - 6} y={y - h} width="12" height={h} fill="#8a8f98" strokeWidth="4" />
    <rect x={x - 16} y={y - h - 50} width="32" height="56" rx="16" fill="#2a2d33" strokeWidth="5" /><path d={`M${x - 12} ${y - h - 36} H${x + 12} M${x - 12} ${y - h - 24} H${x + 12}`} stroke="#8a8f98" strokeWidth="3" /></g>
);

/* ===================================== ШКОЛЬНОЕ КРЫЛЬЦО ===================================== */
export const SchoolPorch: React.FC<{blur?: number}> = ({blur = 0}) => {
  const f = useCurrentFrame();
  return (<BG blur={blur}>
    <rect width="1080" height="1920" fill="#1a2238" />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={(i * 131) % 1080} cy={(i * 71) % 600} r="2" fill="#fff" opacity=".5" />)}
    <rect x="-20" y="420" width="1120" height="1000" fill="#8a4a3a" stroke={O} strokeWidth="9" />
    {Array.from({length: 20}).map((_, i) => <line key={i} x1="-20" y1={460 + i * 50} x2="1100" y2={460 + i * 50} stroke="#6e3a2e" strokeWidth="5" />)}
    <rect x="360" y="700" width="360" height="720" fill="#3a2a22" stroke={O} strokeWidth="9" />
    <rect x="380" y="720" width="150" height="680" fill="#ffd89a" opacity=".9" /><rect x="550" y="720" width="150" height="680" fill="#ffd89a" opacity=".9" />
    <g transform="translate(540,620)"><rect x="-260" y="-50" width="520" height="90" rx="10" fill="#2a3a5a" stroke={O} strokeWidth="6" /><text x="0" y="14" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="50" fill="#ffd23f">MILLBROOK ELEMENTARY</text></g>
    {/* фонарь */}
    <g stroke={O} strokeWidth="7"><rect x="160" y="560" width="22" height="900" fill="#2a2d33" /><path d="M130 520 L212 520 L196 590 L146 590 Z" fill="#ffe7a0" /></g>
    <path d="M171 590 L20 1500 L420 1500 Z" fill="#ffe7a0" opacity=".16" />
    {/* ступени */}
    {[0, 1, 2].map((i) => <rect key={i} x={200 - i * 60} y={1420 + i * 60} width={680 + i * 120} height="60" fill="#a9b1ba" stroke={O} strokeWidth="6" />)}
    <path d={`M${200} 1420 H880`} stroke={SNOW} strokeWidth="14" />
    <rect y="1600" width="1080" height="320" fill="#e8eef4" />
    {Array.from({length: 40}).map((_, i) => { const y = ((f * (2 + (i % 3)) + i * 97) % 1920); return <circle key={'s' + i} cx={(i * 113 + Math.sin(f / 20 + i) * 30) % 1080} cy={y} r={3 + (i % 3) * 2} fill="#fff" opacity=".8" />; })}
  </BG>);
};

/* ===================================== УЛИЦА: LUCKY'S → ROSIE'S ===================================== */
export const CrossStreet: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#c9d3df" />
  {/* Rosie's на той стороне */}
  <rect x="80" y="620" width="560" height="620" fill="#e9e2d2" stroke={O} strokeWidth="8" />
  <rect x="60" y="560" width="600" height="90" rx="12" fill="#c23b3b" stroke={O} strokeWidth="8" />
  <text x="360" y="622" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="60" fill="#fff">ROSIE'S DINER</text>
  <rect x="120" y="720" width="300" height="240" fill="#ffe7a0" stroke={O} strokeWidth="7" /><rect x="460" y="760" width="140" height="480" fill="#6a4a33" stroke={O} strokeWidth="7" />
  <rect x="700" y="500" width="400" height="740" fill="#5a3a30" stroke={O} strokeWidth="8" />
  <path d="M60 560 H660 M700 500 H1100" stroke={SNOW} strokeWidth="16" />
  <rect y="1240" width="1080" height="80" fill="#a9b1ba" /><path d="M0 1240 H1080 V1262 Q540 1280 0 1262 Z" fill={SNOW} />
  <rect y="1320" width="1080" height="600" fill="#6c7487" />
  {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={60 + i * 170} y="1500" width="110" height="60" fill="#e8e8e8" />)}
</>);

/* ===================================== РИСУНКИ ===================================== */
const Stick: React.FC<{x: number; y: number; c: string; s?: number; arms?: 'up' | 'l' | 'r' | 'both'; skirt?: boolean}> = ({x, y, c, s = 1, arms = 'both', skirt}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round">
    <circle cx="0" cy="-90" r="26" /><path d="M-9 -94 h2 M9 -94 h2 M-10 -80 Q0 -72 10 -80" strokeWidth="4" />
    <path d="M0 -64 V10" />{skirt ? <path d="M0 -20 L-26 20 H26 Z" fill={c} fillOpacity=".25" /> : null}
    <path d="M0 10 L-20 60 M0 10 L20 60" />
    {arms === 'up' ? <path d="M0 -44 L-34 -80 M0 -44 L34 -80" /> : <path d={`M0 -44 L-40 -20 M0 -44 L40 -20`} />}
  </g>
);
/** рисунок Лили «MY HERO — MY DAD»: папа и мама за руки, Лили посередине */
export const HeroDrawing: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-230" y="-170" width="460" height="340" fill={W} stroke={O} strokeWidth="8" />
    <text x="-14" y="-115" textAnchor="middle" fontFamily="PatrickHand" fontSize="38" fill="#c23b3b">MY HERO — MY DAD</text>
    <circle cx="170" cy="-120" r="26" fill="#ffd23f" stroke="#e0a83a" strokeWidth="4" />
    <Stick x={-120} y={70} c="#2f6db5" s={1.05} />
    <Stick x={0} y={90} c="#e0a83a" s={0.72} skirt />
    <Stick x={120} y={70} c="#c23b3b" s={1.0} skirt />
    <path d="M-80 48 L-24 66 M24 66 L80 48" stroke={O} strokeWidth="5" strokeLinecap="round" />
    {[[-60, -40], [60, -40]].map(([hx, hy], i) => <path key={i} d={`M${hx} ${hy + 10} C${hx - 16} ${hy - 6} ${hx - 6} ${hy - 18} ${hx} ${hy - 8} C${hx + 6} ${hy - 18} ${hx + 16} ${hy - 6} ${hx} ${hy + 10} Z`} fill="#e2405a" />)}
    <path d="M-230 150 Q0 120 230 150 V170 H-230 Z" fill="#8fd08f" />
  </g>
);
/** старый рисунок «MY FAMILY» из Ep 1: папа зачёркнут */
export const FamilyDrawingOld: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-230" y="-170" width="460" height="340" fill={W} stroke={O} strokeWidth="8" />
    <text x="0" y="-115" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#c23b3b">MY FAMILY</text>
    <Stick x={-120} y={70} c="#2f6db5" s={1.05} /><Stick x={0} y={90} c="#e0a83a" s={0.72} skirt /><Stick x={120} y={70} c="#c23b3b" s={1.0} skirt />
    <path d="M-180 -40 L-60 140 M-60 -40 L-180 140" stroke="#111" strokeWidth="12" strokeLinecap="round" />
  </g>
);
/** рисунки других детей */
export const KidDrawing: React.FC<{x: number; y: number; s?: number; kind: 'fire' | 'grandma' | 'dog'; rot?: number}> = ({x, y, s = 1, kind, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-230" y="-170" width="460" height="340" fill={W} stroke={O} strokeWidth="8" />
    {kind === 'fire' ? <><text x="0" y="-115" textAnchor="middle" fontFamily="PatrickHand" fontSize="44" fill="#c23b3b">MY HERO: FIREMAN</text>
      <rect x="40" y="-40" width="150" height="150" fill="#c23b3b" stroke={O} strokeWidth="5" /><path d="M60 -40 Q90 -100 120 -40 Q140 -90 170 -40" fill="#ffb24a" stroke="#e06a2a" strokeWidth="4" />
      <Stick x={-90} y={80} c="#c23b3b" /><path d="M-118 -12 Q-90 -36 -62 -12 Z" fill="#ffd23f" stroke={O} strokeWidth="4" /></> : null}
    {kind === 'grandma' ? <><text x="0" y="-115" textAnchor="middle" fontFamily="PatrickHand" fontSize="44" fill="#8a3aa8">MY HERO: GRANDMA</text>
      <Stick x={0} y={80} c="#8a3aa8" s={1.1} skirt /><circle cx="0" cy="-30" r="34" fill="none" stroke="#cfcac2" strokeWidth="14" /><circle cx="130" cy="40" r="40" fill="#e0a83a" stroke={O} strokeWidth="4" /><path d="M100 40 H160 M130 10 V70" stroke="#c98a3a" strokeWidth="4" /></> : null}
    {kind === 'dog' ? <><text x="0" y="-115" textAnchor="middle" fontFamily="PatrickHand" fontSize="44" fill="#2f6db5">MY HERO: BISCUIT</text>
      <ellipse cx="0" cy="40" rx="110" ry="60" fill="#c98a3a" stroke={O} strokeWidth="5" /><circle cx="110" cy="-10" r="44" fill="#c98a3a" stroke={O} strokeWidth="5" /><circle cx="124" cy="-20" r="6" fill={O} />
      <path d="M-60 90 V140 M60 90 V140 M-20 95 V140 M20 95 V140" stroke={O} strokeWidth="9" strokeLinecap="round" /><path d="M-110 30 Q-160 -20 -140 -40" fill="none" stroke={O} strokeWidth="9" /></> : null}
  </g>
);

/* ===================================== КОПИЛКА, ГРУЗОВИК ===================================== */
export const PiggyGlued: React.FC<{x: number; y: number; s?: number; label?: number}> = ({x, y, s = 1, label = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="7" strokeLinejoin="round">
    <ellipse cx="0" cy="-110" rx="170" ry="120" fill="#f5a8c0" />
    <circle cx="170" cy="-120" r="50" fill="#f5a8c0" /><ellipse cx="200" cy="-120" rx="22" ry="28" fill="#e888a8" />
    <path d="M-60 -220 L-30 -260 L0 -220" fill="#f5a8c0" /><circle cx="120" cy="-160" r="8" fill={O} />
    <rect x="-40" y="-236" width="80" height="12" rx="4" fill="#2a2d33" />
    {[-100, 60].map((k) => <rect key={k} x={k - 24} y="-20" width="48" height="60" rx="10" fill="#e888a8" />)}
    <path d="M-120 -180 L-60 -120 L-100 -60 L-30 -20 M40 -200 L80 -130 L40 -60" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="12 8" />
    <g opacity={label}><rect x="-150" y="-140" width="300" height="70" rx="8" fill={W} transform="rotate(-6)" /><text x="0" y="-92" textAnchor="middle" fontFamily="PatrickHand" fontSize="36" fill="#c23b3b" stroke="none" transform="rotate(-6)">FOR LILY'S COLLEGE</text></g>
  </g>
);
export const MovingTruck: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="9" strokeLinejoin="round">
    <rect x="-520" y="-560" width="760" height="500" rx="16" fill="#e8e8e8" />
    <text x="-140" y="-290" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="72" fill="#2f6db5" stroke="none">MOVERS</text>
    <path d="M240 -60 V-420 H400 L480 -280 V-60 Z" fill="#2f6db5" /><path d="M270 -390 H390 L440 -290 H270 Z" fill="#9fc0dc" />
    <circle cx="-360" cy="-50" r="70" fill="#1a1a1a" /><circle cx="360" cy="-50" r="70" fill="#1a1a1a" />
  </g>
);

/* ===================================== РЕКВИЗИТ В РУКАХ ===================================== */
export const COCOA = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="1.8"><rect x="-12" y="-14" width="24" height="26" rx="3" fill="#e2405a" /><path d="M12 -8 q8 0 8 7 q0 7 -8 7" fill="none" strokeWidth="2.6" /><ellipse cx="0" cy="-14" rx="11" ry="3" fill="#6a3a1a" /><circle cx="-4" cy="-16" r="3" fill="#fff" /><circle cx="3" cy="-17" r="3" fill="#fff" /></g>);
export const COINS = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="1.2">{[[-6, 0], [4, -2], [0, -7], [8, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i % 2 ? '#cfd3d8' : '#e0b040'} />)}</g>);
export const HERO_SMALL = (cx: number, cy: number, rot = 0, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.4"><rect x="-26" y="-19" width="52" height="38" fill={W} /><text x="0" y="-9" textAnchor="middle" fontFamily="PatrickHand" fontSize="7" fill="#c23b3b" stroke="none">MY HERO</text>{[[-12, '#2f6db5'], [0, '#e0a83a'], [12, '#c23b3b']].map(([x, c]) => <g key={String(x)} fill="none" stroke={c as string} strokeWidth="1.6"><circle cx={x as number} cy="1" r="3.4" /><path d={`M${x} 4 V13`} /></g>)}</g>);
export const PAPER_BACK = (cx: number, cy: number, rot = 0, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.4"><rect x="-26" y="-19" width="52" height="38" fill="#efe9dc" /></g>);
