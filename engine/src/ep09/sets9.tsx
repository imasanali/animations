import React from 'react';
import {useCurrentFrame} from 'remotion';
import {svgStr} from '../ep02/props2';
import {BG} from '../ep01/sets';
import {W, SNOW} from '../ep07/Ep07';
import {Pie} from '../ep07/Ep07';

const O = '#262421';
const STEEL = '#c9ced6';
const STEEL2 = '#a9b0b9';

/* ===================================== КУХНЯ ЗАКУСОЧНОЙ ===================================== */
/** большая духовка; open 0..1 — дверца, smoke — дым, burnt — внутри угольки */
export const Oven: React.FC<{x: number; y: number; s?: number; open?: number; smoke?: number; burnt?: boolean; glow?: boolean}> = ({x, y, s = 1, open = 0, smoke = 0, burnt, glow = true}) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    <rect x="-200" y="-520" width="400" height="520" rx="14" fill={STEEL} strokeWidth="9" />
    <rect x="-200" y="-520" width="400" height="90" rx="14" fill={STEEL2} strokeWidth="8" />
    {[-120, -40, 40, 120].map((k) => <circle key={k} cx={k} cy="-475" r="20" fill="#2a2d33" strokeWidth="5" />)}
    {/* окно / проём */}
    <rect x="-160" y="-390" width="320" height="260" rx="10" fill={glow ? '#ffb24a' : '#2a2d33'} strokeWidth="8" />
    {burnt ? [-80, 0, 80].map((k) => <ellipse key={k} cx={k} cy="-200" rx="36" ry="12" fill="#1a1412" strokeWidth="4" />) : [-80, 0, 80].map((k) => <g key={k} transform={`translate(${k},-205) scale(.26)`}><Pie x={0} y={0} /></g>)}
    <rect x="-160" y="-390" width="320" height="260" rx="10" fill="#fff" opacity=".12" strokeWidth="0" />
    {/* дверца откидывается вниз */}
    {open > 0 ? <path d={`M-180 -110 L180 -110 L${180 + open * 40} ${-110 + open * 200} L${-180 - open * 40} ${-110 + open * 200} Z`} fill={STEEL2} strokeWidth="8" /> : <rect x="-180" y="-110" width="360" height="40" rx="8" fill={STEEL2} strokeWidth="6" />}
    <rect x="-120" y="-60" width="240" height="22" rx="10" fill="#8a8f98" strokeWidth="5" />
    {smoke > 0 ? [0, 1, 2, 3, 4].map((i) => { const t = ((f * 1.2 + i * 18) % 90) / 90; return <circle key={i} cx={-60 + i * 30 + Math.sin(f / 9 + i) * 30} cy={-400 - t * 500 * smoke} r={(40 + t * 90) * smoke} fill="#2a2626" opacity={(1 - t) * 0.75} strokeWidth="0" />; }) : null}
  </g>);
};
/** кухня закусочной ночью: кафель, полки с мукой, часы, задняя дверь */
export const DinerKitchen: React.FC<{clock?: string; door?: boolean; blur?: number}> = ({clock = '11:40', door = true, blur = 0}) => (<BG blur={blur}>
  <rect width="1080" height="1920" fill="#dfe6e8" />
  {Array.from({length: 16}).map((_, r) => Array.from({length: 10}).map((_, c) => <rect key={`${r}-${c}`} x={c * 110 + (r % 2) * 55 - 55} y={r * 90} width="108" height="88" fill={(r + c) % 2 ? '#e9eff0' : '#d6dee0'} />))}
  <rect x="60" y="330" width="520" height="24" fill="#8a6b4c" stroke={O} strokeWidth="6" />
  {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${120 + i * 120},330)`}><path d="M-42 0 L-48 -120 Q0 -136 48 -120 L42 0 Z" fill="#f3ede0" stroke={O} strokeWidth="5" /><text x="0" y="-50" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="24" fill="#c23b3b">FLOUR</text></g>)}
  <g transform="translate(840,300)"><circle r="80" fill="#fff" stroke={O} strokeWidth="8" /><text x="0" y="22" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="52" fill="#222">{clock}</text></g>
  {door ? <><rect x="880" y="560" width="200" height="800" fill="#7a8a8f" stroke={O} strokeWidth="9" /><rect x="900" y="600" width="80" height="22" fill="#c23b3b" stroke={O} strokeWidth="4" /><text x="940" y="618" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="16" fill="#fff">EXIT</text></> : null}
  <rect y="1360" width="1080" height="560" fill="#b8bcc0" />
  {Array.from({length: 10}).map((_, r) => Array.from({length: 12}).map((_, c) => (r + c) % 2 ? <rect key={`f${r}-${c}`} x={c * 100 - 40} y={1360 + r * 60} width="100" height="60" fill="#a5a9ae" /> : null))}
</BG>);
/** стальной рабочий стол на переднем плане */
export const SteelTable: React.FC<{y?: number; x0?: number; x1?: number}> = ({y = 1420, x0 = -40, x1 = 1120}) => (<g>
  <rect x={x0} y={y} width={x1 - x0} height="40" fill={STEEL} stroke={O} strokeWidth="8" />
  <rect x={x0 + 20} y={y + 40} width={x1 - x0 - 40} height="500" fill="#8a8f98" stroke={O} strokeWidth="6" />
  <rect x={x0 + 20} y={y + 200} width={x1 - x0 - 40} height="16" fill={STEEL2} />
</g>);

/* ===================================== УЛИЦА, АВТОБУС ===================================== */
/** утренняя улица с остановкой */
export const DayStop: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#cfd9e6" />
  <rect x="-20" y="560" width="520" height="760" fill="#b8754e" stroke={O} strokeWidth="8" />
  {[0, 1].map((i) => <rect key={i} x={60 + i * 220} y="660" width="160" height="200" fill="#ffe7a0" stroke={O} strokeWidth="7" />)}
  <rect x="560" y="720" width="540" height="600" fill="#7d8a8f" stroke={O} strokeWidth="8" />
  <rect x="640" y="800" width="380" height="200" fill="#ffe7a0" stroke={O} strokeWidth="7" />
  <path d="M-20 560 H500 M560 720 H1100" stroke={SNOW} strokeWidth="18" />
  <rect y="1320" width="1080" height="160" fill="#a9b1ba" />
  <path d="M0 1320 H1080 V1350 Q540 1370 0 1350 Z" fill={SNOW} />
  <rect y="1480" width="1080" height="440" fill="#6c7487" />
  <g stroke={O} strokeWidth="8"><rect x="120" y="760" width="18" height="600" fill="#8a8f98" /><rect x="60" y="700" width="160" height="80" rx="10" fill="#2f5fa8" /><text x="140" y="755" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#fff" stroke="none">BUS</text></g>
</>);
/** борт автобуса с открытой передней дверью (крупно); x — центр двери */
export const BusDoor: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="9" strokeLinejoin="round">
    <rect x="-900" y="-1100" width="2000" height="1040" rx="50" fill="#e7a72a" />
    <rect x="-900" y="-520" width="2000" height="50" fill="#c2851d" />
    {[-760, 300, 640].map((k) => <rect key={k} x={k} y="-1000" width="300" height="360" rx="20" fill="#2b3a52" />)}
    <rect x="-200" y="-1020" width="400" height="960" fill="#1a2232" />
    <path d="M-150 -400 Q-120 -500 -60 -520 Q0 -500 30 -400 Z" fill="#2b3a52" strokeWidth="0" />
    <circle cx="-60" cy="-600" r="56" fill="#3a4a62" strokeWidth="0" />
    {[0, 1].map((i) => <rect key={i} x={i ? 200 - 200 * (1 - open) - 10 : -200 + 0} y="-1020" width={10 + 190 * (1 - open)} height="960" fill="#9fc0dc" fillOpacity=".55" />)}
    <rect x="-200" y="-140" width="400" height="40" fill="#5a5f66" /><rect x="-200" y="-100" width="400" height="40" fill="#4a4f56" />
    <text x="650" y="-300" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="70" fill="#5a3a08" stroke="none">MILLBROOK TRANSIT</text>
    <circle cx="-560" cy="-60" r="110" fill="#1a1a1a" /><circle cx="-560" cy="-60" r="44" fill="#666" />
  </g>
);
/** переулок у Lucky's: кирпич, снег, мусорный бак, следы, конверт */
export const LuckysAlley: React.FC<{env?: boolean; steps?: number}> = ({env = true, steps = 1}) => (<>
  <rect width="1080" height="1920" fill="#b9c3cf" />
  <rect x="-20" y="200" width="500" height="1300" fill="#5a3a30" stroke={O} strokeWidth="9" />
  {Array.from({length: 26}).map((_, i) => <line key={i} x1="-20" y1={240 + i * 50} x2="480" y2={240 + i * 50} stroke="#47302a" strokeWidth="5" />)}
  <rect x="760" y="300" width="340" height="1200" fill="#4a3a36" stroke={O} strokeWidth="9" />
  <rect x="480" y="200" width="280" height="1100" fill="#8a96a3" />
  <rect x="520" y="1080" width="200" height="260" rx="10" fill="#3f6a4a" stroke={O} strokeWidth="8" /><rect x="510" y="1060" width="220" height="40" rx="8" fill="#2f5a3a" stroke={O} strokeWidth="6" />
  <path d="M-20 1300 L1100 1300 V1920 H-20 Z" fill="#e8eef4" />
  <path d="M480 1300 L380 1920 H900 L760 1300 Z" fill="#dde5ee" />
  {Array.from({length: 8}).map((_, i) => i / 8 < steps ? <ellipse key={i} cx={560 + (i % 2) * 40 + i * 12} cy={1420 + i * 60} rx={14 + i * 2} ry={7 + i} fill="#9aa8b8" /> : null)}
  {env ? <g transform="translate(400,1560) rotate(-10)"><rect x="-120" y="-70" width="240" height="140" fill="#f6eedd" stroke={O} strokeWidth="6" /><path d="M-120 -70 L0 10 L120 -70" fill="none" stroke={O} strokeWidth="5" /><text x="0" y="50" textAnchor="middle" fontFamily="PatrickHand" fontSize="30" fill="#c23b3b">FOR DADDY'S DEBT</text></g> : null}
</>);

/* ===================================== ВСТАВКИ ===================================== */
/** блокнот: математика долга */
export const MathPad: React.FC<{k: number}> = ({k}) => {
  const v = (a: number) => Math.max(0, Math.min(1, (k - a) * 6));
  return (<g transform="translate(540,960) rotate(-2)">
    <rect x="-380" y="-520" width="760" height="1040" fill={W} stroke={O} strokeWidth="10" />
    {Array.from({length: 11}).map((_, i) => <line key={i} x1="-360" y1={-400 + i * 86} x2="360" y2={-400 + i * 86} stroke="#a9c3dd" strokeWidth="4" />)}
    <line x1="-280" y1="-520" x2="-280" y2="520" stroke="#e8a0a0" strokeWidth="4" />
    <text x="-250" y="-330" fontFamily="PatrickHand" fontSize="74" fill="#1f8f4a" opacity={v(0)}>HAVE  $2,865</text>
    <text x="-250" y="-200" fontFamily="PatrickHand" fontSize="74" fill="#c23b3b" opacity={v(0.2)}>NEED  $5,372</text>
    <line x1="-260" y1="-160" x2={-260 + 560 * v(0.35)} y2="-160" stroke="#222" strokeWidth="7" />
    <text x="-250" y="-60" fontFamily="PatrickHand" fontSize="90" fill="#c23b3b" opacity={v(0.45)}>−$2,507</text>
    <text x="-250" y="120" fontFamily="PatrickHand" fontSize="74" fill="#1d3f8f" opacity={v(0.65)}>72 PIES × $35</text>
    <text x="-250" y="240" fontFamily="PatrickHand" fontSize="90" fill="#1f8f4a" opacity={v(0.8)}>= $2,520 ✓</text>
    <text x="-250" y="380" fontFamily="PatrickHand" fontSize="56" fill="#555" opacity={v(0.9)}>by morning?!</text>
  </g>);
};
/** телефон крупно: уведомление ставок → удаление */
export const PhoneBet: React.FC<{tap?: number; del?: number}> = ({tap = 0, del = 0}) => {
  const f = useCurrentFrame();
  return (<g transform="translate(540,960)">
    <rect x="-300" y="-560" width="600" height="1120" rx="60" fill="#111" stroke={O} strokeWidth="10" />
    <rect x="-270" y="-520" width="540" height="1040" rx="40" fill="#0f1a2e" />
    <text x="0" y="-440" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="64" fill="#fff">3:00</text>
    {del < 1 ? (<g opacity={1 - del} transform={`scale(${1 - del * 0.4})`}>
      <rect x="-240" y="-340" width="480" height="420" rx="30" fill="#1f2f4f" stroke="#ffd23f" strokeWidth={4 + Math.abs(Math.sin(f / 5)) * 6} />
      <rect x="-210" y="-310" width="80" height="80" rx="18" fill="#ffd23f" /><text x="-170" y="-252" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#111">$</text>
      <text x="-110" y="-280" fontFamily="Rubik" fontWeight="900" fontSize="36" fill="#ffd23f">BETMAX</text>
      <text x="-110" y="-240" fontFamily="Rubik" fontWeight="700" fontSize="24" fill="#9ab">we miss you, Ray!</text>
      <text x="0" y="-150" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="46" fill="#fff">LIONS −3.5</text>
      <text x="0" y="-90" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="38" fill="#7fe07a">BET $407 → WIN $814</text>
      <rect x="-190" y="-40" width="380" height="90" rx="20" fill="#e23b3b" transform={`scale(${1 - tap * 0.05})`} /><text x="0" y="20" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#fff">BET NOW</text>
    </g>) : null}
    {del > 0 && del < 1 ? <g transform="translate(0,260)"><rect x="-170" y="-50" width="340" height="100" rx="20" fill="#fff" /><text x="0" y="18" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#e23b3b">🗑 DELETE</text></g> : null}
    {del >= 1 ? <text x="0" y="0" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#7fe07a">App deleted ✓</text> : null}
  </g>);
};
/** машинка для пересчёта денег на столе */
export const CashCounter: React.FC<{x: number; y: number; s?: number; n: number; run?: boolean}> = ({x, y, s = 1, n, run}) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    <path d="M-160 0 L-140 -150 H140 L160 0 Z" fill="#3a3f48" strokeWidth="8" />
    <rect x="-110" y="-130" width="220" height="70" rx="8" fill="#0d1a10" strokeWidth="5" />
    <text x="0" y="-80" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="50" fill="#7fe07a">{n.toLocaleString('en-US')}</text>
    <rect x="-90" y="-210" width="180" height="70" rx="6" fill="#8fc38f" strokeWidth="5" transform={run ? `translate(0,${(f % 4) * 2})` : undefined} />
    {run ? [0, 1, 2].map((i) => <rect key={i} x={-80 + ((f * 9 + i * 50) % 160)} y="-40" width="60" height="30" rx="3" fill="#a8d8a0" strokeWidth="3" />) : null}
  </g>);
};
/** расписка IOU (rip 0..1 — разорвана) */
export const IOU: React.FC<{x: number; y: number; s?: number; rip?: number}> = ({x, y, s = 1, rip = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="5">
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * rip * 90},${rip * 30}) rotate(${sd * rip * 14})`}>
      <path d={sd < 0 ? 'M-200 -120 H0 L-14 -60 L10 0 L-10 60 L4 120 H-200 Z' : 'M0 -120 H200 V120 H4 L-10 60 L10 0 L-14 -60 Z'} fill="#f6eedd" />
    </g>)}
    <g opacity={1 - rip}>
      <text x="0" y="-60" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="56" fill="#222" stroke="none">IOU</text>
      <text x="0" y="0" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#222" stroke="none">R. KOWALSKI</text>
      <text x="0" y="60" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#c23b3b" stroke="none">$6,000</text>
    </g>
  </g>
);

/* ===================================== РЕКВИЗИТ В РУКАХ (координаты рига) ===================================== */
export const REMOTE = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.6"><rect x="-6" y="-30" width="12" height="40" rx="4" fill="#2a2d33" /><circle cx="0" cy="-22" r="2.6" fill="#e23b3b" /></g>);
export const KEYS = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="1.6"><circle cx="0" cy="-8" r="7" fill="none" stroke="#c9a04a" strokeWidth="3" /><path d="M-2 0 L-6 22 L-1 22 L0 18 L3 18 M4 -1 L10 20 L14 18" stroke="#c9a04a" strokeWidth="3.4" fill="none" /></g>);
export const FAT_ENV = (cx: number, cy: number, rot = 0, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.8"><rect x="-26" y="-16" width="52" height="32" rx="3" fill="#d9b47c" /><path d="M-26 -16 L0 2 L26 -16" fill="none" /><rect x="-22" y="-22" width="44" height="8" fill="#8fc38f" /></g>);
export const PHONE9 = (cx: number, cy: number, rot = 0, glow = true) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.6"><rect x="-10" y="-18" width="20" height="36" rx="3" fill="#111" /><rect x="-8" y="-15" width="16" height="28" rx="1" fill={glow ? '#ffd23f' : '#1f2f4f'} /></g>);
export const DRAWING = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.4"><rect x="-22" y="-16" width="44" height="32" fill="#fbfaf5" />{[[-12, '#2f6db5'], [0, '#c23b3b'], [12, '#e0a83a']].map(([x, c]) => <g key={String(x)}><circle cx={x as number} cy="-5" r="3.4" fill="none" stroke={c as string} strokeWidth="1.6" /><path d={`M${x} -2 V8`} stroke={c as string} strokeWidth="1.6" /></g>)}</g>);
export const BURNT = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2"><rect x="-44" y="-6" width="88" height="10" rx="3" fill="#8a8f98" />{[-26, 0, 26].map((k) => <ellipse key={k} cx={k} cy="-8" rx="11" ry="5" fill="#1a1412" />)}</g>);
export const MITCH_ENV = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-28" y="-16" width="56" height="32" rx="3" fill="#efe4cf" /><path d="M-28 -16 L0 2 L28 -16" fill="none" /><text x="0" y="12" textAnchor="middle" fontFamily="PatrickHand" fontSize="9" fill="#c23b3b" stroke="none">MITCH 25%</text></g>);
