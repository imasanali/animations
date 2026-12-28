import React from 'react';
import {useCurrentFrame} from 'remotion';
import {svgStr} from '../ep02/props2';
import {Pie, PIEBOX, W, SNOW} from '../ep07/Ep07';

const O = '#262421';
const MINT = '#9fd8c4';
const MINT2 = '#6fb8a0';
const CHROME = '#d8dde3';

/* ===================================== ЗАКУСОЧНАЯ ===================================== */
/** неоновая вывеска закусочной */
const Neon: React.FC<{text: string; x: number; y: number; size: number; c: string; on?: boolean; font?: string}> = ({text, x, y, size, c, on = true, font = 'Rubik'}) => (
  <g>
    {on ? <text x={x} y={y} textAnchor="middle" fontFamily={font} fontWeight="900" fontSize={size} fill="none" stroke={c} strokeWidth={size / 5} opacity=".35" style={{filter: 'blur(6px)'}}>{text}</text> : null}
    <text x={x} y={y} textAnchor="middle" fontFamily={font} fontWeight="900" fontSize={size} fill={on ? '#fff' : '#777'} stroke={on ? c : '#444'} strokeWidth={size / 14}>{text}</text>
  </g>
);
/** закусочная снаружи, день, снег */
export const DinerOut: React.FC = () => {
  const f = useCurrentFrame();
  return (<>
    <rect width="1080" height="1920" fill="#cfd9e6" />
    <rect y="0" width="1080" height="500" fill="#e3e9f0" />
    {/* фасад */}
    <rect x="-20" y="420" width="1120" height="1000" fill="#f3ede0" stroke={O} strokeWidth="9" />
    <rect x="-20" y="420" width="1120" height="70" fill={MINT} stroke={O} strokeWidth="8" />
    <rect x="-20" y="1180" width="1120" height="60" fill="#c23b3b" stroke={O} strokeWidth="8" />
    {Array.from({length: 18}).map((_, i) => <rect key={i} x={i * 64} y="1240" width="32" height="180" fill={i % 2 ? '#2a2a30' : '#f3ede0'} />)}
    {/* вывеска */}
    <rect x="130" y="180" width="820" height="230" rx="30" fill="#1f2a3a" stroke={O} strokeWidth="10" />
    <Neon text="ROSIE'S" x={540} y={315} size={128} c="#ff5a7a" on={f % 50 > 2} />
    <Neon text="DINER · EST. 1962" x={540} y={385} size={50} c="#5ad8c4" />
    {/* окна с тёплым светом */}
    {[0, 1].map((i) => <g key={i}>
      <rect x={60 + i * 640} y="560" width="320" height="560" fill="#ffe2a0" stroke={O} strokeWidth="10" />
      <rect x={60 + i * 640} y="560" width="320" height="560" fill="#fff" opacity=".25" />
      <rect x={60 + i * 640} y="900" width="320" height="34" fill={MINT} stroke={O} strokeWidth="5" />
      <path d={`M${90 + i * 640} 600 L${170 + i * 640} 600 L${90 + i * 640} 700 Z`} fill="#fff" opacity=".5" />
    </g>)}
    <text x="220" y="680" textAnchor="middle" fontFamily="PatrickHand" fontSize="54" fill="#c23b3b">OPEN</text>
    <text x="860" y="680" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#1f2a3a">COFFEE 99¢</text>
    {/* дверь */}
    <rect x="430" y="640" width="220" height="540" fill="#c23b3b" stroke={O} strokeWidth="10" />
    <rect x="460" y="680" width="160" height="240" fill="#ffe2a0" stroke={O} strokeWidth="7" />
    <rect x="600" y="960" width="22" height="70" rx="6" fill={CHROME} stroke={O} strokeWidth="5" />
    {/* тротуар, снег */}
    <rect x="-20" y="1420" width="1120" height="500" fill="#a9b1ba" />
    <path d="M-20 1420 H1100 V1470 Q540 1500 -20 1470 Z" fill={SNOW} />
    <path d="M-20 1180 Q200 1160 380 1180 M700 1180 Q900 1160 1100 1180" stroke={SNOW} strokeWidth="14" fill="none" />
    <path d="M130 180 Q540 150 950 180" stroke={SNOW} strokeWidth="16" fill="none" strokeLinecap="round" />
  </>);
};
/** закусочная внутри: задняя стена, витрина для пирогов, касса */
export const DinerIn: React.FC<{pie?: boolean; sign?: string}> = ({pie = false, sign = 'PIE OF THE DAY: —'}) => (<>
  <rect width="1080" height="1920" fill="#f3ede0" />
  <rect y="0" width="1080" height="140" fill={MINT} />
  <rect y="140" width="1080" height="18" fill="#c23b3b" />
  {/* меню */}
  <rect x="60" y="230" width="430" height="330" rx="10" fill="#1f2a3a" stroke={O} strokeWidth="9" />
  <text x="275" y="300" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#ffd23f">MENU</text>
  {['EGGS ANY STYLE  4.50', 'PANCAKES  5.25', 'BURGER  7.95', 'COFFEE  .99'].map((s, i) => <text key={i} x="95" y={360 + i * 52} fontFamily="PatrickHand" fontSize="38" fill="#fff">{s}</text>)}
  {/* окошко на кухню */}
  <rect x="560" y="250" width="440" height="240" fill="#7a6a58" stroke={O} strokeWidth="9" />
  <rect x="580" y="270" width="400" height="200" fill="#4a3f36" />
  <rect x="560" y="470" width="440" height="30" fill={CHROME} stroke={O} strokeWidth="6" />
  <path d="M620 440 q20 -40 40 0 M860 440 q20 -50 40 0" stroke="#fff" strokeWidth="6" fill="none" opacity=".35" />
  {/* часы */}
  <circle cx="520" cy="660" r="56" fill="#fff" stroke={O} strokeWidth="8" /><path d="M520 660 V620 M520 660 L548 672" stroke={O} strokeWidth="7" strokeLinecap="round" />
  {/* задняя стойка с витриной */}
  <rect x="0" y="900" width="1080" height="40" fill="#b9a27d" stroke={O} strokeWidth="7" />
  <rect x="0" y="940" width="1080" height="420" fill="#8a6b4c" />
  <g transform="translate(250,900)">
    <path d="M-170 0 V-180 Q-170 -230 -110 -230 H110 Q170 -230 170 -180 V0 Z" fill="#e9f4f8" fillOpacity=".55" stroke={O} strokeWidth="8" />
    <rect x="-170" y="-20" width="340" height="20" fill={CHROME} stroke={O} strokeWidth="5" />
    {pie ? <g transform="translate(0,-40) scale(.62)"><Pie x={0} y={0} /></g> : <ellipse cx="0" cy="-26" rx="100" ry="16" fill="#fff" stroke={O} strokeWidth="4" />}
    <g transform="translate(0,-280)"><rect x="-190" y="-40" width="380" height="72" rx="10" fill={W} stroke={O} strokeWidth="6" />
      <text x="0" y="12" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#c23b3b">{sign}</text></g>
  </g>
  {/* касса */}
  <g transform="translate(820,900)">
    <rect x="-110" y="-150" width="220" height="150" rx="10" fill="#c9ced6" stroke={O} strokeWidth="8" />
    <rect x="-80" y="-230" width="160" height="80" fill="#2a2d33" stroke={O} strokeWidth="7" /><text x="0" y="-175" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="40" fill="#7fe07a">0.00</text>
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-90 + (i % 4) * 46} y={-130 + Math.floor(i / 4) * 44} width="34" height="32" rx="5" fill="#fff" stroke={O} strokeWidth="3" />)}
  </g>
  {/* пол */}
  <rect y="1360" width="1080" height="560" fill="#f3f3f0" />
  {Array.from({length: 8}).map((_, r) => Array.from({length: 12}).map((_, c) => (r + c) % 2 ? <rect key={`${r}-${c}`} x={c * 100 - 40} y={1360 + r * 80} width="100" height="80" fill="#2a2a30" /> : null))}
</>);
/** стойка закусочной на переднем плане (по пояс взрослому); x0 — левый край */
export const Counter: React.FC<{y?: number; x0?: number; x1?: number; stools?: number[]}> = ({y = 1330, x0 = 300, x1 = 1120, stools = []}) => (<g>
  <rect x={x0} y={y} width={x1 - x0} height="46" rx="8" fill="#e8ebee" stroke={O} strokeWidth="8" />
  <rect x={x0 + 10} y={y + 46} width={x1 - x0 - 10} height="460" fill={MINT} stroke={O} strokeWidth="8" />
  <rect x={x0 + 10} y={y + 46} width={x1 - x0 - 10} height="24" fill={CHROME} stroke={O} strokeWidth="5" />
  {Array.from({length: 9}).map((_, i) => <line key={i} x1={x0 + 10} y1={y + 120 + i * 40} x2={x1} y2={y + 120 + i * 40} stroke={MINT2} strokeWidth="5" />)}
  {stools.map((x) => <g key={x} transform={`translate(${x},${y + 380})`}>
    <rect x="-10" y="0" width="20" height="200" fill={CHROME} stroke={O} strokeWidth="5" />
    <ellipse cx="0" cy="0" rx="90" ry="26" fill="#c23b3b" stroke={O} strokeWidth="7" /><ellipse cx="0" cy="-8" rx="74" ry="16" fill="#e05a5a" />
  </g>)}
</g>);
/** кабинка: спинка + стол на переднем плане справа */
export const BoothBack: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}><path d="M-260 0 V-520 Q-260 -560 -220 -560 H220 Q260 -560 260 -520 V0 Z" fill="#c23b3b" stroke={O} strokeWidth="9" />
    {[-150, -50, 50, 150].map((k) => <line key={k} x1={k} y1="-530" x2={k} y2="-20" stroke="#9a2a2a" strokeWidth="6" />)}</g>
);
export const BoothTable: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}><rect x="-300" y="0" width="600" height="44" rx="8" fill="#e8ebee" stroke={O} strokeWidth="8" />
    <rect x="-30" y="44" width="60" height="500" fill={CHROME} stroke={O} strokeWidth="6" />
    <g transform="translate(-150,-6)"><ellipse cx="0" cy="0" rx="70" ry="16" fill="#fff" stroke={O} strokeWidth="5" /><ellipse cx="0" cy="-6" rx="44" ry="10" fill="#e6b864" /></g>
    <g transform="translate(130,-10)"><rect x="-26" y="-60" width="52" height="64" rx="6" fill="#fff" stroke={O} strokeWidth="5" /><path d="M26 -46 q22 0 22 18 q0 18 -22 18" fill="none" stroke={O} strokeWidth="5" /><ellipse cx="0" cy="-58" rx="22" ry="5" fill="#5a3a22" /></g></g>
);

/* ===================================== LUCKY'S ===================================== */
export const LuckysOut: React.FC = () => {
  const f = useCurrentFrame();
  return (<>
    <rect width="1080" height="1920" fill="#b9c3cf" />
    <rect x="-20" y="300" width="1120" height="1260" fill="#5a3a30" stroke={O} strokeWidth="9" />
    {Array.from({length: 24}).map((_, i) => <g key={i}><line x1="-20" y1={340 + i * 52} x2="1100" y2={340 + i * 52} stroke="#47302a" strokeWidth="5" />
      {Array.from({length: 9}).map((_, k) => <line key={k} x1={(i % 2 ? 60 : 0) + k * 130} y1={340 + i * 52} x2={(i % 2 ? 60 : 0) + k * 130} y2={392 + i * 52} stroke="#47302a" strokeWidth="5" />)}</g>)}
    <rect x="180" y="380" width="720" height="250" rx="24" fill="#14161b" stroke={O} strokeWidth="10" />
    <Neon text="LUCKY'S" x={540} y={540} size={150} c="#3fd06a" on={f % 70 > 3} />
    <g transform="translate(250,470)"><path d="M0 0 q-30 -40 0 -60 q30 20 0 60 q40 -30 60 0 q-20 30 -60 0 q30 40 0 60 q-30 -20 0 -60 q-40 30 -60 0 q20 -30 60 0 Z" fill="#3fd06a" stroke="#1a7a3a" strokeWidth="4" opacity={f % 70 > 3 ? 1 : 0.4} /></g>
    <text x="540" y="600" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#ffd23f" letterSpacing="8">BAR · SPORTS · SINCE 1979</text>
    {/* дверь */}
    <rect x="620" y="800" width="260" height="660" fill="#2a1f1a" stroke={O} strokeWidth="10" />
    <rect x="690" y="860" width="120" height="90" fill="#ffcf70" stroke={O} strokeWidth="6" opacity=".85" />
    <rect x="840" y="1130" width="22" height="80" rx="6" fill="#c9a04a" stroke={O} strokeWidth="5" />
    <rect x="600" y="780" width="300" height="30" fill="#14161b" stroke={O} strokeWidth="6" />
    {/* окно с пивной вывеской */}
    <rect x="80" y="820" width="380" height="380" fill="#1a1d24" stroke={O} strokeWidth="10" />
    <Neon text="BEER" x={270} y={1040} size={96} c="#ff6a3a" on={f % 40 > 1} />
    <text x="270" y="1130" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#5aa8ff" opacity=".85">GAME DAY</text>
    {/* тротуар */}
    <rect x="-20" y="1460" width="1120" height="460" fill="#8c939b" />
    <path d="M-20 1460 H1100 V1500 Q540 1530 -20 1500 Z" fill={SNOW} />
    <path d="M180 380 Q540 360 900 380" stroke={SNOW} strokeWidth="14" fill="none" strokeLinecap="round" />
  </>);
};
/** задняя комната: стена телевизоров со спортом */
export const BackRoom: React.FC = () => {
  const f = useCurrentFrame();
  const scr = (i: number) => {
    const k = Math.floor(f / 40 + i * 3) % 4;
    return k === 0 ? '#2f8f4a' : k === 1 ? '#3a7a3a' : k === 2 ? '#c96a2a' : '#2a5fa8';
  };
  return (<>
    <rect width="1080" height="1920" fill="#2a2326" />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={i * 80} y="0" width="40" height="1300" fill="#2f272b" />)}
    {/* стена телевизоров */}
    {Array.from({length: 9}).map((_, i) => {
      const cx = 220 + (i % 3) * 320; const cy = 260 + Math.floor(i / 3) * 230;
      return (<g key={i} transform={`translate(${cx},${cy})`}>
        <rect x="-140" y="-95" width="280" height="190" rx="8" fill="#111" stroke={O} strokeWidth="7" />
        <rect x="-126" y="-82" width="252" height="164" fill={scr(i)} />
        <path d="M-126 30 H126" stroke="#fff" strokeWidth="3" opacity=".5" />
        {[0, 1, 2].map((k) => <circle key={k} cx={-80 + ((f * (2 + k) + i * 40 + k * 70) % 200)} cy={-30 + k * 26} r="7" fill={k ? '#fff' : '#ffd23f'} stroke={O} strokeWidth="2" />)}
        <rect x="-126" y="56" width="252" height="26" fill="#000" opacity=".55" />
        <text x="-112" y="76" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#fff">{['DET 14 · CHI 10', 'LIVE · 3RD', 'ODDS +250', 'MIL 88 · BOS 91', 'NHL · 2ND', 'LIVE', 'GB 21 · MIN 17', 'PARLAY', 'FINAL'][i]}</text>
        <rect x="-140" y="-95" width="280" height="190" rx="8" fill="#fff" opacity={0.05 + 0.04 * Math.sin(f / 5 + i)} />
      </g>);
    })}
    {/* дверь слева */}
    <rect x="-20" y="900" width="140" height="520" fill="#3a2a22" stroke={O} strokeWidth="9" />
    <rect y="1400" width="1080" height="520" fill="#1f1a1c" />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={i * 220 - 100} y1="1400" x2={i * 260 - 400} y2="1920" stroke="#2a2326" strokeWidth="6" />)}
  </>);
};
/** лампа над столом (конус света) */
export const HangLamp: React.FC<{x: number; y: number}> = ({x, y}) => (<g>
  <path d={`M${x - 330} 1900 L${x - 70} ${y + 60} H${x + 70} L${x + 330} 1900 Z`} fill="#ffe2a0" opacity=".13" />
  <line x1={x} y1="-10" x2={x} y2={y} stroke="#111" strokeWidth="6" />
  <path d={`M${x - 90} ${y + 60} L${x - 40} ${y} H${x + 40} L${x + 90} ${y + 60} Z`} fill="#1f5a3a" stroke={O} strokeWidth="7" />
  <ellipse cx={x} cy={y + 62} rx="60" ry="12" fill="#fff6c8" />
</g>);
/** карточный стол на переднем плане */
export const CardTable: React.FC<{y?: number; cash?: boolean}> = ({y = 1360, cash = true}) => (<g>
  <path d={`M60 ${y} H1020 L1100 ${y + 170} H-20 Z`} fill="#1f6a3e" stroke={O} strokeWidth="9" strokeLinejoin="round" />
  <path d={`M90 ${y + 14} H990 L1060 ${y + 156} H20 Z`} fill="none" stroke="#2f8a52" strokeWidth="5" />
  <rect x="-20" y={y + 170} width="1120" height="40" fill="#5a3a22" stroke={O} strokeWidth="8" />
  <rect x="-20" y={y + 210} width="1120" height="600" fill="#151214" />
  {cash ? <g transform={`translate(880,${y + 70})`}>{Array.from({length: 4}).map((_, i) => <g key={i} transform={`translate(${(i % 2) * 70},${-i * 10})`}><rect x="-50" y="-18" width="100" height="36" rx="4" fill="#8fc38f" stroke={O} strokeWidth="4" /><rect x="-10" y="-18" width="20" height="36" fill="#f3ede0" stroke={O} strokeWidth="3" /></g>)}</g> : null}
  <g transform={`translate(170,${y + 80})`}><ellipse cx="0" cy="0" rx="56" ry="16" fill="#3a3a40" stroke={O} strokeWidth="5" /><path d="M-10 -4 L30 -14" stroke="#ddd" strokeWidth="6" /></g>
</g>);

/* ===================================== ДОМ ===================================== */
/** комната Лили, ночь */
export const LilyRoom: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#b8a6d0" />
  {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 100} y="0" width="50" height="1360" fill="#ad9ac6" />)}
  <rect x="620" y="300" width="360" height="440" fill="#5e4a3a" stroke={O} strokeWidth="10" />
  <rect x="640" y="320" width="320" height="400" fill="#1d2840" />
  {[[700, 380], [880, 420], [760, 520], [920, 600]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#fff" />)}
  <rect x="794" y="320" width="12" height="400" fill="#5e4a3a" />
  {[[120, 300], [300, 220], [460, 360], [200, 520]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y}) scale(1.4)`} d="M0 -20 L6 -6 L20 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-20 -6 L-6 -6 Z" fill="#ffe98a" stroke={O} strokeWidth="3" />)}
  <rect x="80" y="620" width="300" height="380" fill={W} stroke={O} strokeWidth="7" transform="rotate(-3 230 810)" />
  <text x="230" y="720" textAnchor="middle" fontFamily="PatrickHand" fontSize="50" fill="#c23b3b" transform="rotate(-3 230 810)">MY FAMILY</text>
  <g transform="rotate(-3 230 810)">{[[160, 860], [230, 850], [300, 880]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y - 50} r="22" fill="none" stroke={['#2f6db5', '#c23b3b', '#e0a83a'][i]} strokeWidth="6" /><path d={`M${x} ${y - 28} V${y + 40} M${x - 30} ${y} H${x + 30}`} stroke={['#2f6db5', '#c23b3b', '#e0a83a'][i]} strokeWidth="6" /></g>)}</g>
  <rect y="1360" width="1080" height="560" fill="#8a7462" />
  {/* кровать */}
  <rect x="-40" y="1000" width="560" height="420" rx="30" fill="#f2a6c0" stroke={O} strokeWidth="9" />
  <rect x="-40" y="1100" width="560" height="60" fill="#e48aa8" />
  <rect x="30" y="1030" width="200" height="90" rx="30" fill="#fff" stroke={O} strokeWidth="7" />
</>);
/** прихожая ночью: крючок с курткой Рэя */
export const HallHook: React.FC<{coat?: boolean}> = ({coat = true}) => (<>
  <rect width="1080" height="1920" fill="#8a7d64" />
  {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 100} y="0" width="50" height="1400" fill="#827559" />)}
  <rect x="200" y="380" width="680" height="40" fill="#6a4a33" stroke={O} strokeWidth="8" />
  {[320, 540, 760].map((x) => <path key={x} d={`M${x} 420 V470 Q${x} 500 ${x + 26} 492`} fill="none" stroke="#c9a04a" strokeWidth="12" strokeLinecap="round" />)}
  {coat ? <g transform="translate(540,470)"><path d="M-130 0 Q0 -30 130 0 L190 640 Q0 680 -190 640 Z" fill="#6e5236" stroke={O} strokeWidth="9" />
    <path d="M-130 0 Q0 60 130 0 L120 60 Q0 110 -120 60 Z" fill="#c9b48a" stroke={O} strokeWidth="7" />
    <path d="M0 50 V660" stroke={O} strokeWidth="6" /><rect x="70" y="330" width="90" height="100" rx="10" fill="#5e452c" stroke={O} strokeWidth="6" /></g> : null}
  <rect y="1400" width="1080" height="520" fill="#6a5a48" />
  <rect x="140" y="1700" width="800" height="200" rx="20" fill="#7a3a37" opacity=".7" />
</>);
/** телевизор крупно: новости (rig — внутри экрана) */
export const NewsTV: React.FC<{t: number; fg?: boolean}> = ({t, fg}) => fg ? (<g>
  <rect x="80" y="1000" width="920" height="140" fill="#c23b3b" />
  <rect x="80" y="1000" width="200" height="140" fill="#fff" /><text x="180" y="1086" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="48" fill="#c23b3b">TECH</text>
  <text x="300" y="1060" fontFamily="Rubik" fontWeight="900" fontSize="36" fill="#fff">WHITAKER'S PARTNER UNVEILS</text>
  <text x="300" y="1112" fontFamily="Rubik" fontWeight="900" fontSize="36" fill={YEL}>KESTREL AI · "MY VISION"</text>
  <rect x="80" y="460" width="920" height="680" fill="#fff" opacity={0.03 + 0.02 * Math.sin(t / 3)} />
  <rect x="40" y="420" width="1000" height="760" rx="30" fill="none" stroke={O} strokeWidth="12" />
</g>) : (<g>
  <rect width="1080" height="1920" fill="#1a1620" />
  <rect x="40" y="420" width="1000" height="760" rx="30" fill="#0d0d10" stroke={O} strokeWidth="12" />
  <clipPath id="tv8"><rect x="80" y="460" width="920" height="680" rx="10" /></clipPath>
  <g clipPath="url(#tv8)">
    <rect x="80" y="460" width="920" height="680" fill="#0f2040" />
    <circle cx="540" cy="620" r="300" fill="#1f4a8a" opacity=".55" />
    <g transform="translate(540,600)"><path d="M-160 0 Q-60 -90 0 -20 Q60 -90 160 0 Q60 -40 0 30 Q-60 -40 -160 0 Z" fill="#5ad8ff" opacity=".8" /></g>
    <text x="540" y="740" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="80" fill="#fff" letterSpacing="10">KESTREL AI</text>
  </g>
  <rect x="440" y="1180" width="200" height="80" fill="#0d0d10" stroke={O} strokeWidth="8" />
</g>);
const YEL = '#ffd23f';

/* ===================================== РЕКВИЗИТ В РУКАХ (координаты рига) ===================================== */
export const SPOON = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-2.5" y="-30" width="5" height="34" rx="2" fill="#d8dde3" /><ellipse cx="0" cy="-34" rx="6" ry="8" fill="#d8dde3" /></g>);
export const POT = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2" strokeLinejoin="round">
  <path d="M-6 -16 q-16 2 -16 18 q0 16 16 18" fill="none" strokeWidth="5" stroke="#1a1a1a" />
  <path d="M0 -22 H24 L28 -14 Q44 4 36 22 Q26 34 12 34 Q-2 34 -6 22 Q-12 4 0 -14 Z" fill="#dfeef6" fillOpacity=".85" />
  <path d="M-8 6 Q-6 30 12 32 Q30 32 38 6 Z" fill="#5a3a22" />
  <path d="M-2 -24 H26 V-16 H-2 Z" fill="#1a1a1a" /><path d="M26 -20 L36 -24 L34 -16 Z" fill="#1a1a1a" />
  <path d="M6 -8 Q2 6 6 18" stroke="#fff" strokeWidth="2.4" fill="none" opacity=".7" /></g>);
export const NAPKIN = (cx: number, cy: number, rot = 0, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.6"><rect x="-22" y="-22" width="44" height="44" fill="#fff" /><path d="M-14 -8 H14 M-14 0 H10 M-14 8 H12" stroke="#2f6db5" strokeWidth="1.6" /></g>);
export const ENVELOPE = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-26" y="-14" width="52" height="28" rx="2" fill="#efe4cf" /><path d="M-26 -14 L0 4 L26 -14" fill="none" /><rect x="-20" y="-22" width="40" height="10" fill="#8fc38f" /></g>);
export const MATCHBOX = (cx: number, cy: number, rot = 0, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.6"><rect x="-14" y="-9" width="28" height="18" rx="2" fill="#1f6a3e" /><text x="0" y="4" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="8" fill="#ffd23f" stroke="none">LUCKY'S</text></g>);
export const FORK = (cx: number, cy: number, rot = 0, bite = false) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.6"><rect x="-2" y="-30" width="4" height="34" rx="2" fill="#d8dde3" /><path d="M-6 -30 V-44 M-2 -30 V-44 M2 -30 V-44 M6 -30 V-44" strokeWidth="1.8" /><path d="M-7 -31 H7" strokeWidth="2" />{bite ? <path d="M-9 -44 L9 -44 L4 -56 Z" fill="#e0a85a" /> : null}</g>);
export const PIN = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2"><rect x="-60" y="-9" width="120" height="18" rx="9" fill="#d9b47c" /><rect x="-80" y="-5" width="22" height="10" rx="4" fill="#a87840" /><rect x="58" y="-5" width="22" height="10" rx="4" fill="#a87840" /></g>);
export const HAMMER = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-3" y="-34" width="6" height="40" rx="2" fill="#c9a04a" /><rect x="-12" y="-44" width="24" height="12" rx="2" fill="#6a6f78" /></g>);
export const STICKER = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="1.4"><circle r="9" fill="#ffd23f" /><text y="3" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="6" fill="#c23b3b" stroke="none">KP</text></g>);
export const BOXSTACK = (cx: number, cy: number, n = 3) => Array.from({length: n}).map((_, i) => PIEBOX(cx, cy - i * 26, 1.05)).join('');
export const MUG = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="1.8"><rect x="-12" y="-14" width="24" height="26" rx="3" fill="#2f6db5" /><path d="M12 -8 q10 0 10 8 q0 8 -10 8" fill="none" strokeWidth="2.6" /></g>);
/** сумка на плече (через руку) */
export const BAG = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2"><path d="M-14 -40 Q0 -60 14 -40" fill="none" strokeWidth="3" /><rect x="-26" y="-40" width="52" height="40" rx="6" fill="#8a3a37" /></g>);

/* ===================================== ВСТАВКИ ===================================== */
/** развёрнутая коробка из-под хлопьев: бизнес-план */
export const PlanBox: React.FC<{k: number}> = ({k}) => {
  const vis = (a: number) => Math.max(0, Math.min(1, (k - a) * 6));
  return (<g transform="translate(540,960) rotate(-3)">
    <rect x="-400" y="-560" width="800" height="1120" fill="#d9b47c" stroke={O} strokeWidth="10" />
    <rect x="-370" y="-530" width="740" height="1060" fill="#e8cf9c" />
    <text x="0" y="-430" textAnchor="middle" fontFamily="PatrickHand" fontSize="72" fill="#c23b3b">KOWALSKI PIES</text>
    <text x="0" y="-350" textAnchor="middle" fontFamily="PatrickHand" fontSize="54" fill="#1d3f8f">— BUSINESS PLAN —</text>
    <g fill="#e23b3b" opacity=".85">{[[-300, -470], [300, -470], [-300, 460], [300, 460]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="16" />)}</g>
    <text x="-330" y="-190" fontFamily="PatrickHand" fontSize="70" fill="#222" opacity={vis(0.05)}>31 pre-orders</text>
    <text x="-330" y="-100" fontFamily="PatrickHand" fontSize="70" fill="#222" opacity={vis(0.18)}>× $35 = $1,085</text>
    <line x1="-340" y1="-50" x2={-340 + 680 * vis(0.3)} y2="-50" stroke="#222" strokeWidth="6" />
    <text x="-330" y="70" fontFamily="PatrickHand" fontSize="66" fill="#222" opacity={vis(0.4)}>STEADY CLIENT =</text>
    <text x="-330" y="190" fontFamily="PatrickHand" fontSize="120" fill="#c23b3b" opacity={vis(0.55)}>???</text>
    <ellipse cx="-230" cy="150" rx={140 * vis(0.7)} ry={90 * vis(0.7)} fill="none" stroke="#c23b3b" strokeWidth="9" />
    <text x="-330" y="380" fontFamily="PatrickHand" fontSize="54" fill="#555" opacity={vis(0.85)}>every week → every month</text>
  </g>);
};
/** салфетка со сделкой */
export const NapkinDeal: React.FC<{k: number}> = ({k}) => {
  const vis = (a: number) => Math.max(0, Math.min(1, (k - a) * 5));
  return (<g transform="translate(540,960) rotate(4)">
    <rect x="-380" y="-380" width="760" height="760" fill="#fff" stroke={O} strokeWidth="10" />
    <path d="M-380 -340 Q-360 -380 -320 -380 M380 340 Q360 380 320 380" stroke="#ddd" strokeWidth="6" fill="none" />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={-350 + (i % 9) * 88} cy={i < 9 ? -350 : 350} r="6" fill="#ddd" />)}
    <text x="0" y="-180" textAnchor="middle" fontFamily="PatrickHand" fontSize="96" fill="#1d3f8f" opacity={vis(0.05)}>30 PIES / WEEK</text>
    <text x="0" y="-40" textAnchor="middle" fontFamily="PatrickHand" fontSize="96" fill="#1d3f8f" opacity={vis(0.25)}>× $18</text>
    <line x1="-260" y1="20" x2={-260 + 520 * vis(0.4)} y2="20" stroke="#1d3f8f" strokeWidth="7" />
    <text x="0" y="150" textAnchor="middle" fontFamily="PatrickHand" fontSize="130" fill="#1f8f4a" opacity={vis(0.5)}>= $540</text>
    <text x="120" y="290" textAnchor="middle" fontFamily="PatrickHand" fontSize="60" fill="#c23b6a" opacity={vis(0.75)} transform="rotate(-6 120 290)">— Rosie ♥</text>
  </g>);
};
/** копилка-свинка; broken — разбита */
export const Piggy: React.FC<{x: number; y: number; s?: number; broken?: number}> = ({x, y, s = 1, broken = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="7" strokeLinejoin="round">
    {broken < 0.5 ? (<>
      <ellipse cx="0" cy="0" rx="150" ry="110" fill="#f2a6c0" />
      <ellipse cx="150" cy="-10" rx="40" ry="34" fill="#f7c0d4" /><circle cx="142" cy="-14" r="6" fill={O} /><circle cx="162" cy="-14" r="6" fill={O} />
      <path d="M-60 -100 L-30 -150 L-10 -100 Z M40 -104 L70 -150 L80 -96 Z" fill="#f2a6c0" />
      <circle cx="80" cy="-40" r="9" fill={O} /><rect x="-40" y="-112" width="70" height="12" rx="6" fill="#5a3a3a" />
      {[-90, -30, 30, 90].map((k) => <rect key={k} x={k - 18} y="90" width="36" height="50" rx="8" fill="#f2a6c0" />)}
    </>) : (<>
      {[[-120, 40, -30], [-30, 70, 20], [60, 50, -10], [140, 30, 40], [-60, -20, 60], [40, -10, -50]].map(([px, py, r], i) => <path key={i} transform={`translate(${px},${py}) rotate(${r})`} d="M-40 -20 L30 -30 L45 20 L-20 35 Z" fill="#f2a6c0" />)}
      {Array.from({length: 14}).map((_, i) => <circle key={'c' + i} cx={-220 + ((i * 67) % 440)} cy={90 + ((i * 29) % 60)} r="20" fill={i % 3 ? '#c9ced6' : '#d9a24a'} strokeWidth="4" />)}
    </>)}
  </g>
);
/** конверт Лили */
export const LilyEnvelope: React.FC<{x: number; y: number; s?: number; rot?: number; write?: number}> = ({x, y, s = 1, rot = -4, write = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-300" y="-170" width="600" height="340" fill="#f6eedd" stroke={O} strokeWidth="9" />
    <path d="M-300 -170 L0 30 L300 -170" fill="none" stroke={O} strokeWidth="7" />
    <text x="0" y="110" textAnchor="middle" fontFamily="PatrickHand" fontSize="64" fill="#c23b3b" opacity={Math.min(1, write * 2)}>FOR DADDY'S</text>
    <text x="0" y="160" textAnchor="middle" fontFamily="PatrickHand" fontSize="54" fill="#c23b3b" opacity={Math.max(0, write * 2 - 1)}>DEBT ♥</text>
  </g>
);
/** спичечный коробок крупно */
export const MatchboxBig: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-260" y="-160" width="520" height="320" rx="16" fill="#1f6a3e" stroke={O} strokeWidth="10" />
    <rect x="-230" y="-130" width="460" height="260" rx="10" fill="none" stroke="#ffd23f" strokeWidth="6" />
    <text x="0" y="-20" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="110" fill="#ffd23f">LUCKY'S</text>
    <text x="0" y="60" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="48" fill="#fff">14 MILL ST</text>
    <text x="0" y="112" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#ff8a8a">noon ✓</text>
  </g>
);
/** магнит на двери пикапа */
export const Magnet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x="-130" y="-70" width="260" height="140" rx="18" fill={W} stroke={O} strokeWidth="7" />
    <text x="0" y="-12" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#c23b3b">KOWALSKI</text>
    <text x="0" y="40" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#1d3f8f">PIES 🥧</text>
  </g>
);
/** дом Ковальски ночью: крыльцо с открытой дверью, снег */
export const HouseNight: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#16203a" />
  {[[120, 200], [420, 120], [760, 260], [980, 140], [300, 380]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#fff" opacity=".7" />)}
  <rect x="-20" y="420" width="760" height="1000" fill="#7d8a8f" stroke={O} strokeWidth="9" />
  {Array.from({length: 16}).map((_, i) => <line key={i} x1="-20" y1={460 + i * 60} x2="740" y2={460 + i * 60} stroke="#6a767b" strokeWidth="5" />)}
  <path d="M-60 440 L360 200 L780 440 Z" fill="#3a3436" stroke={O} strokeWidth="9" />
  <path d="M-40 436 L360 210 L760 436" fill="none" stroke={SNOW} strokeWidth="16" />
  <rect x="80" y="620" width="200" height="220" fill="#ffe2a0" stroke={O} strokeWidth="8" /><rect x="176" y="620" width="8" height="220" fill={O} />
  <rect x="400" y="760" width="220" height="560" fill="#ffd98a" stroke={O} strokeWidth="10" />
  <path d="M400 760 L330 790 V1350 L400 1320 Z" fill="#7a3a37" stroke={O} strokeWidth="8" />
  <rect x="340" y="1320" width="340" height="40" fill="#8a7462" stroke={O} strokeWidth="7" />
  <rect x="320" y="1360" width="380" height="40" fill="#8a7462" stroke={O} strokeWidth="7" />
  <path d="M400 1320 L120 1920 H900 L620 1320 Z" fill="#ffe2a0" opacity=".08" />
  <rect x="-20" y="1400" width="1120" height="520" fill="#cfd9e6" />
  <path d="M-20 1400 Q540 1370 1100 1400" fill="none" stroke="#e8eef4" strokeWidth="20" />
  <rect x="380" y="1400" width="260" height="520" fill="#b8c4d2" />
</>);
