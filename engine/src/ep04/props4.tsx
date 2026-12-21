import React from 'react';
import {useCurrentFrame} from 'remotion';
import {rand} from '../lib/anim';
import {svgStr} from '../ep02/props2';
import {S} from '../ep02/sets';
import {StreetDay} from '../ep03/props3';

/* Декорации и предметы Ep4 «Curb Alert». Сцены в координатах кадра 1080×1920. */
const O = '#262421';
const SNOW = '#eef3f8';

/* ------------------------------ ВЕЩИ С ОБОЧИНЫ ------------------------------ */
/** Снегоуборщик. open — снят кожух, smoke 0..1 — клуб дыма, run — тряска мотора */
export const Snowblower: React.FC<{x: number; y: number; s?: number; open?: boolean; smoke?: number; run?: boolean; flip?: boolean}> = ({x, y, s = 1, open, smoke = 0, run, flip}) => {
  const f = useCurrentFrame(); const sh = run ? Math.sin(f * 3.1) * 4 : 0;
  return (
    <g transform={`translate(${x + sh},${y}) scale(${flip ? -s : s},${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
      {/* ручки */}
      <path d="M60 -150 L230 -470 M110 -130 L270 -440" fill="none" stroke={O} strokeWidth="22" strokeLinecap="round" />
      <path d="M60 -150 L230 -470 M110 -130 L270 -440" fill="none" stroke="#3a3d44" strokeWidth="12" strokeLinecap="round" />
      <path d="M215 -480 L290 -440" stroke="#111" strokeWidth="26" strokeLinecap="round" />
      {/* ковш */}
      <path d="M-260 0 L-260 -200 Q-260 -230 -230 -230 L-20 -230 L20 0 Z" fill="#d6372f" />
      <path d="M-240 -20 Q-140 -190 -40 -20" fill="#1c1c1e" />
      <path d="M-200 -40 l50 -100 M-150 -40 l50 -100 M-100 -40 l40 -90" stroke="#8a8a8a" strokeWidth="10" />
      {/* жёлоб */}
      <path d="M-160 -230 L-140 -360 Q-120 -390 -80 -380 L-40 -360 L-90 -230 Z" fill="#c22f28" />
      {/* мотор */}
      <rect x="-20" y="-260" width="170" height="200" rx="18" fill={open ? '#555b63' : '#2b2d31'} />
      {open ? <g strokeWidth="6"><circle cx="40" cy="-190" r="30" fill="#8b8f96" /><rect x="80" y="-230" width="50" height="40" fill="#c8a24a" /><path d="M10 -120 q50 -30 110 0" fill="none" stroke="#111" strokeWidth="10" /></g>
        : <text x="65" y="-150" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#e8e8e8" stroke="none">SNOW</text>}
      <circle cx="40" cy="0" r="60" fill="#1a1a1a" /><circle cx="40" cy="0" r="22" fill="#666" />
      {smoke > 0 ? <g stroke="none" opacity={1 - smoke * 0.6}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={-130 - i * 40 - smoke * 120} cy={-390 - i * 60 - smoke * 160} r={40 + i * 18 + smoke * 40} fill="#c9ccd2" />)}</g> : null}
    </g>
  );
};
/** Кукольный домик. fixed 0..1: сломанная крыша → свежая красная */
export const Dollhouse: React.FC<{x: number; y: number; s?: number; fixed?: number; brush?: number}> = ({x, y, s = 1, fixed = 0, brush}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <rect x="-200" y="-320" width="400" height="320" fill="#f2d8b8" />
    <line x1="-200" y1="-160" x2="200" y2="-160" />
    <line x1="0" y1="-320" x2="0" y2="0" />
    {[[-150, -280], [50, -280], [-150, -120], [50, -120]].map(([a, b], i) => <rect key={i} x={a} y={b} width="100" height="80" fill="#9fd0ea" />)}
    {/* крыша: сломанная половина */}
    <path d="M-240 -320 L0 -520 L240 -320 Z" fill={fixed >= 1 ? '#d6372f' : '#8a6a52'} />
    {fixed < 1 ? <path d={`M0 -520 L240 -320 L${240 - 240 * fixed} -320 Z`} fill="#d6372f" strokeWidth="0" /> : null}
    {fixed < 0.3 ? <path d="M60 -470 l40 50 l-30 10 l50 60" fill="none" strokeWidth="7" /> : null}
    {fixed >= 1 ? <g stroke="none" fill="#fff">{[[-80, -400], [70, -420], [10, -460]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="10" />)}</g> : null}
    {brush !== undefined ? <g transform={`translate(${240 - 240 * fixed},${-330 + Math.sin(brush) * 14}) rotate(-35)`}><rect x="-8" y="-150" width="16" height="130" fill="#c89c64" /><path d="M-14 -24 h28 l-4 40 h-20 z" fill="#d6372f" /></g> : null}
  </g>
);
export const KidBike: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" fill="none" strokeLinejoin="round">
    <circle cx="-130" cy="-80" r="80" strokeWidth="14" /><circle cx="130" cy="-80" r="80" strokeWidth="14" />
    <path d="M-130 -80 L-20 -80 L60 -200 L-60 -200 Z M60 -200 L130 -80 M-60 -200 L-80 -240 M60 -200 L50 -260" stroke="#e86d9a" strokeWidth="16" />
    <path d="M-110 -250 h60" stroke={O} strokeWidth="20" strokeLinecap="round" /><path d="M30 -270 h50" stroke={O} strokeWidth="14" strokeLinecap="round" />
    <path d="M50 -262 l-10 30" stroke="#fff" strokeWidth="6" />
  </g>
);
export const FloorLamp: React.FC<{x: number; y: number; s?: number; on?: boolean}> = ({x, y, s = 1, on}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    {on ? <path d="M-110 -560 L-240 0 H240 L110 -560 Z" fill="#ffe7a8" opacity=".25" stroke="none" /> : null}
    <ellipse cx="0" cy="0" rx="90" ry="20" fill="#3a3d44" />
    <rect x="-8" y="-560" width="16" height="560" fill="#b0a48a" />
    <path d="M-110 -560 L-70 -720 H70 L110 -560 Z" fill={on ? '#fff3c4' : '#e7d3a6'} />
  </g>
);
export const FreeBox: React.FC<{x: number; y: number; s?: number; label?: string; rot?: number}> = ({x, y, s = 1, label = 'FREE', rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="7" strokeLinejoin="round">
    <rect x="-110" y="-150" width="220" height="150" fill="#c89c64" />
    <path d="M-110 -150 L-140 -200 L-20 -190 Z M110 -150 L140 -200 L20 -190 Z" fill="#d9b27a" />
    <text x="0" y="-55" textAnchor="middle" fontFamily="PatrickHand" fontSize="62" fill="#1f3f7a" stroke="none">{label}</text>
  </g>
);
/** ценник «$0» / «$350» */
export const PriceTag: React.FC<{x: number; y: number; text: string; k?: number; c?: string}> = ({x, y, text, k = 1, c = '#fff'}) => (
  <g transform={`translate(${x},${y}) scale(${k})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
    <path d="M-80 -40 H60 L100 0 L60 40 H-80 Z" fill={c} /><circle cx="62" cy="0" r="8" fill="#fff" />
    <text x="-14" y="18" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="46" fill="#c23b3b" stroke="none">{text}</text>
  </g>
);
/** утро вывоза мусора: улица + вещи на обочине. tags 0..1 — появление ценников $0 */
export const CurbStreet: React.FC<{tags?: number; taken?: number}> = ({tags = 0, taken = 0}) => (
  <>
    <StreetDay plowed={1} />
    <path d="M-20 1560 H1100" stroke="#9aa3ad" strokeWidth="18" />
    {/* мусорные баки */}
    {[[90, 1560], [990, 1560]].map(([a, b], i) => <g key={i} stroke={O} strokeWidth="7"><rect x={a - 55} y={b - 190} width="110" height="190" rx="10" fill={i ? '#3f6f4a' : '#3a4a6a'} /><rect x={a - 65} y={b - 210} width="130" height="30" rx="8" fill="#2a2d33" /></g>)}
    {taken < 1 ? <Snowblower x={300} y={1600} s={0.55} /> : null}
    <Dollhouse x={560} y={1590} s={0.45} />
    <KidBike x={790} y={1600} s={0.55} />
    <FloorLamp x={920} y={1590} s={0.55} />
    <FreeBox x={180} y={1640} s={0.6} rot={-6} /><FreeBox x={680} y={1660} s={0.55} rot={5} />
    {[[230, 1260], [560, 1290], [790, 1380], [930, 1150]].map(([a, b], i) => tags > i / 4 ? <PriceTag key={i} x={a} y={b} text="$0" k={Math.min(1, (tags - i / 4) * 6)} /> : null)}
  </>
);

/* ------------------------------ ГАРАЖ ------------------------------ */
export const Garage: React.FC<{door?: boolean; evening?: boolean}> = ({door = true, evening}) => (
  <>
    <rect width="1080" height="1920" fill={evening ? '#5d5448' : '#8c8070'} />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={i * 130} y="0" width="8" height="1400" fill="#00000018" />)}
    {/* перфорированная доска с инструментами */}
    <rect x="80" y="360" width="560" height="420" fill="#c9a77a" stroke={O} strokeWidth="8" />
    {Array.from({length: 60}).map((_, i) => <circle key={i} cx={110 + (i % 12) * 45} cy={390 + Math.floor(i / 12) * 80} r="5" fill="#9b7d58" />)}
    <g stroke={O} strokeWidth="7" strokeLinejoin="round">
      <path d="M150 420 v200 M120 420 h60" stroke="#6d6f75" strokeWidth="16" />
      <path d="M260 430 l0 190 m-30 -190 q30 -40 60 0" stroke="#6d6f75" strokeWidth="14" fill="none" />
      <rect x="350" y="420" width="40" height="150" rx="10" fill="#d6372f" /><rect x="362" y="560" width="16" height="90" fill="#9a9a9a" />
      <path d="M450 430 h120 v40 h-120z" fill="#e7a72a" /><rect x="480" y="470" width="30" height="120" fill="#e7a72a" />
      <circle cx="560" cy="660" r="60" fill="none" stroke="#2b2d31" strokeWidth="16" />
    </g>
    {/* гирлянда */}
    <path d="M0 220 Q270 300 540 230 Q810 160 1080 240" stroke={O} strokeWidth="4" fill="none" />
    {Array.from({length: 11}).map((_, i) => <circle key={i} cx={i * 105 + 20} cy={230 + Math.sin(i * 1.2) * 30 + (i % 2 ? 20 : 0)} r="14" fill={['#ff6b5a', '#ffd23f', '#4ade80', '#5ab4ff'][i % 4]} stroke={O} strokeWidth="4" />)}
    {/* открытые ворота: снег на улице */}
    {door ? <g>
      <rect x="700" y="360" width="380" height="1060" fill={evening ? '#33405a' : '#dfe7f0'} stroke={O} strokeWidth="10" />
      <path d="M700 1180 q190 -50 380 0 V1420 H700 Z" fill={evening ? '#9aa8bd' : SNOW} />
      <rect x="690" y="330" width="400" height="50" fill="#b8b8b8" stroke={O} strokeWidth="8" />
    </g> : <rect x="700" y="360" width="380" height="1060" fill="#d8d2c4" stroke={O} strokeWidth="10" />}
    {/* бетонный пол */}
    <rect y="1400" width="1080" height="520" fill="#9a958c" />
    <path d="M0 1400 H1080" stroke={O} strokeWidth="8" />
    <ellipse cx="400" cy="1640" rx="200" ry="40" fill="#7f7a72" opacity=".6" />
    {/* лампа-переноска */}
    <path d="M380 0 V140" stroke={O} strokeWidth="5" /><path d="M340 140 h80 l-20 50 h-40 z" fill="#ffd23f" stroke={O} strokeWidth="6" />
    <path d="M340 190 L120 1400 H700 L420 190 Z" fill="#fff3c4" opacity={evening ? 0.2 : 0.1} />
  </>
);
/** верстак — передний план */
export const Workbench: React.FC<{y?: number}> = ({y = 1500}) => (
  <S>
    <rect x="-40" y={y} width="1160" height="60" fill="#8a6440" stroke={O} strokeWidth="9" />
    <rect x="-40" y={y + 60} width="1160" height={1920 - y} fill="#6b4c30" />
    {[[120, y - 30], [860, y - 24]].map(([a, b], i) => <g key={i} stroke={O} strokeWidth="5">{i ? <path d={`M${a} ${b} h90 v24 h-90z`} fill="#6d6f75" /> : <g><rect x={a} y={b} width="22" height="30" fill="#c23b3b" /><rect x={a + 30} y={b + 6} width="18" height="24" fill="#2f5fa8" /></g>}</g>)}
  </S>
);
/** воспоминание: гараж Гранта с ноутбуками */
export const GrantGarage: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#7d6a52" />
    <rect x="140" y="220" width="800" height="150" rx="10" fill="#2b2b2e" stroke={O} strokeWidth="9" />
    <text x="540" y="292" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="66" fill="#fff">WHITAKER TECH</text>
    <text x="540" y="345" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="36" fill="#ffd23f">EST. IN A GARAGE</text>
    <rect y="1380" width="1080" height="540" fill="#5e5245" />
    <rect x="-20" y="1260" width="1120" height="40" fill="#8a6440" stroke={O} strokeWidth="8" />
    {Array.from({length: 7}).map((_, i) => (
      <g key={i} transform={`translate(${80 + i * 150},${1260 - (i % 2) * 6}) rotate(${(i % 3) - 1})`} stroke={O} strokeWidth="6">
        <rect x="-60" y="-110" width="120" height="90" rx="6" fill="#2b2d31" /><rect x="-50" y="-100" width="100" height="70" fill={i % 3 ? '#3b4250' : '#6fb7e8'} />
        <path d="M-70 -20 h140 l10 20 h-160z" fill="#8a8f98" />
      </g>
    ))}
    {Array.from({length: 5}).map((_, i) => <rect key={i} x={60 + i * 210} y={1440 + (i % 2) * 70} width="160" height="100" fill="#c89c64" stroke={O} strokeWidth="6" />)}
  </>
);

/* ------------------------------ ЛОМБАРД, ОСТАНОВКА, АВТОБУС ------------------------------ */
/** фасад ломбарда. inside — что видно в витрине (ReactNode в координатах кадра) */
export const PawnFront: React.FC<{blink?: boolean}> = ({blink}) => {
  const f = useCurrentFrame(); const on = !blink || f % 24 < 18;
  return (
    <>
      <rect width="1080" height="1920" fill="#1c2033" />
      <rect x="0" y="380" width="1080" height="1100" fill="#5a4a46" stroke={O} strokeWidth="8" />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 ${420 + i * 90} H1080`} stroke="#4c3e3a" strokeWidth="6" />)}
      <rect x="120" y="420" width="840" height="200" rx="20" fill="#13141a" stroke={O} strokeWidth="9" />
      <text x="540" y="510" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="110" fill={on ? '#ff4fa0' : '#5a2a40'} style={{filter: on ? 'drop-shadow(0 0 18px #ff4fa0)' : undefined}}>PAWN</text>
      <text x="540" y="590" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="54" fill={on ? '#5ad7ff' : '#234050'} style={{filter: on ? 'drop-shadow(0 0 12px #5ad7ff)' : undefined}}>CASH 4 GOLD</text>
      <text x="540" y="680" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="42" fill="#e9d9a8">EARL'S</text>
      {/* витрина */}
      <rect x="80" y="720" width="560" height="620" fill="#e9b75e" stroke={O} strokeWidth="10" />
      {/* дверь */}
      <rect x="700" y="720" width="280" height="760" fill="#2a2d33" stroke={O} strokeWidth="10" />
      <rect x="730" y="760" width="220" height="380" fill="#e9b75e" stroke={O} strokeWidth="7" opacity=".85" />
      <circle cx="930" cy="1200" r="14" fill="#d9b23a" stroke={O} strokeWidth="5" />
      <rect y="1480" width="1080" height="440" fill="#8792a6" />
      <path d="M0 1480 H1080" stroke={O} strokeWidth="8" />
      <path d="M0 1700 q540 -30 1080 0 V1920 H0Z" fill={SNOW} opacity=".7" />
    </>
  );
};
/** витрина ломбарда изнутри (фон за стойкой) */
export const PawnInside: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#6b4f3a" />
    {[300, 640, 980].map((y, i) => <rect key={i} x="0" y={y} width="1080" height="24" fill="#4a3424" stroke={O} strokeWidth="6" />)}
    {/* гитары, телевизоры, часы */}
    {[120, 320, 900].map((x, i) => <g key={i} transform={`translate(${x},290) rotate(${i * 5 - 5})`} stroke={O} strokeWidth="6"><ellipse cx="0" cy="-70" rx="55" ry="70" fill={['#c8742a', '#a13b2a', '#2f5fa8'][i]} /><rect x="-8" y="-280" width="16" height="170" fill="#4a3424" /><circle cx="0" cy="-70" r="16" fill="#1a1a1a" /></g>)}
    {[200, 470, 760].map((x, i) => <g key={i} stroke={O} strokeWidth="6"><rect x={x - 100} y="480" width="200" height="150" rx="10" fill="#2b2d31" /><rect x={x - 82} y="496" width="164" height="110" fill="#3b4250" /></g>)}
    {[150, 330, 560, 780, 950].map((x, i) => <g key={i} stroke={O} strokeWidth="5"><circle cx={x} cy="930" r="34" fill="#e6b93b" /><circle cx={x} cy="930" r="22" fill="#fff4cf" /></g>)}
    <rect x="0" y="1340" width="1080" height="580" fill="#3e2c20" />
    <rect x="-20" y="1300" width="1120" height="60" fill="#8a6440" stroke={O} strokeWidth="9" />
    <rect x="300" y="1150" width="460" height="160" fill="#c9e3f2" opacity=".35" stroke={O} strokeWidth="6" />
    <path d="M0 0 H1080 V1920 H0Z" fill="#ffb347" opacity=".08" />
  </>
);
/** руки Earl с лупой над квитанцией — крупный план */
export const EarlHands: React.FC<{k?: number}> = ({k = 1}) => {
  const f = useCurrentFrame(); const wob = Math.sin(f / 8) * 6;
  return (
    <S>
      <rect width="1080" height="1920" fill="#3e2c20" />
      <rect x="-20" y="700" width="1120" height="1300" fill="#8a6440" stroke={O} strokeWidth="9" />
      {/* квитанция */}
      <g transform="translate(540,1150) rotate(-4)">
        <rect x="-320" y="-220" width="640" height="440" fill="#fbf3dc" stroke={O} strokeWidth="8" />
        <text x="0" y="-130" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="58" fill="#2b2b2b">EARL'S PAWN</text>
        <text x="0" y="-60" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#777">Ticket #2291</text>
        <text x="-270" y="40" fontFamily="PatrickHand" fontSize="54" fill="#1f3f7a">Stand mixer</text>
        <text x="-270" y="140" fontFamily="Rubik" fontWeight="800" fontSize="58" fill="#c23b3b">$40</text>
      </g>
      {/* рукава-гавайка и руки в перстнях */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${540 + sd * 330},${1500 + (sd > 0 ? wob : 0)}) scale(${sd},1)`} stroke={O} strokeWidth="8" strokeLinejoin="round">
          <path d="M-60 500 L-80 120 Q-20 60 120 80 L140 500 Z" fill="#2fa3a0" />
          {[[-40, 220], [40, 300], [70, 180]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="22" fill="#ff8a5a" strokeWidth="5" />)}
          <path d="M-70 120 Q-90 -40 0 -80 Q90 -90 120 0 L130 100 Z" fill="#d9a882" />
          <rect x="-10" y="-60" width="40" height="26" rx="6" fill="#e6b93b" strokeWidth="5" />
        </g>
      ))}
      {/* лупа */}
      <g transform={`translate(${620 + wob * 3},${1110 - k * 40})`} stroke={O} strokeWidth="10">
        <circle cx="0" cy="0" r="120" fill="#cfe8ff" opacity=".45" /><rect x="90" y="80" width="40" height="220" rx="14" fill="#3a2a1e" transform="rotate(-40 110 190)" />
      </g>
    </S>
  );
};
/** автобусная остановка вечером напротив ломбарда */
export const BusStop: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#232a44" />
    {/* ломбард на той стороне */}
    <rect x="80" y="700" width="700" height="600" fill="#4a3c38" stroke={O} strokeWidth="7" />
    <text x="430" y="800" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="80" fill="#ff4fa0" style={{filter: 'drop-shadow(0 0 14px #ff4fa0)'}}>PAWN</text>
    <rect x="140" y="860" width="380" height="380" fill="#e9b75e" stroke={O} strokeWidth="7" />
    <rect x="580" y="860" width="150" height="440" fill="#2a2d33" stroke={O} strokeWidth="7" />
    <rect y="1300" width="1080" height="200" fill="#6c7487" />
    <path d="M0 1500 H1080" stroke="#e8e8e8" strokeWidth="10" strokeDasharray="60 40" />
    <rect y="1500" width="1080" height="420" fill="#4f566a" />
    {/* навес остановки */}
    <g stroke={O} strokeWidth="8">
      <rect x="800" y="900" width="20" height="900" fill="#8a8f98" />
      <rect x="840" y="820" width="220" height="60" rx="10" fill="#2f5fa8" />
      <text x="950" y="864" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#fff" stroke="none">BUS</text>
    </g>
  </>
);
export const Bus: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="9" strokeLinejoin="round">
    <rect x="-700" y="-620" width="1400" height="560" rx="40" fill="#e7a72a" />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={-660 + i * 220} y="-560" width="180" height="180" rx="14" fill="#2b3a52" />)}
    <rect x="-700" y="-300" width="1400" height="40" fill="#c2851d" />
    <text x="0" y="-140" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="70" fill="#5a3a08" stroke="none">MILLBROOK TRANSIT</text>
    <circle cx="-450" cy="-60" r="80" fill="#1a1a1a" /><circle cx="450" cy="-60" r="80" fill="#1a1a1a" />
  </g>
);
/** коробка с миксером */
export const MixerBox: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <rect x="-160" y="-260" width="320" height="260" fill="#f3ead8" />
    <path d="M-60 -60 h120 v-30 h-100 q-10 -80 40 -110 q60 -10 80 40 l20 0" fill="#e86d9a" />
    <ellipse cx="0" cy="-60" rx="70" ry="16" fill="#c9ccd2" />
    <text x="0" y="-215" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#c23b3b" stroke="none">KitchenPro</text>
  </g>
);
export const hMixerBox = (cx: number, cy: number, s = 0.3) => svgStr(<MixerBox x={cx} y={cy + 260 * s * 0.5} s={s} />);
export const hBrush = (cx: number, cy: number, rot = -30) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2"><rect x="-3" y="-42" width="6" height="40" fill="#c89c64" /><path d="M-5 -2 h10 l-1 12 h-8z" fill="#d6372f" /></g>,
);
export const hWrench = (cx: number, cy: number, rot = 0) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2.2"><rect x="-4" y="-50" width="8" height="60" rx="3" fill="#8b8f96" /><path d="M-12 -62 q12 -14 24 0 l-6 8 h-12z" fill="#8b8f96" /></g>,
);

/* ------------------------------ ТЕЛЕФОН ------------------------------ */
const PhoneShell: React.FC<{children: React.ReactNode; sh?: number}> = ({children, sh = 0}) => (
  <S>
    <g transform={`translate(${540 + sh},960)`}>
      <rect x="-330" y="-620" width="660" height="1240" rx="70" fill="#111" stroke={O} strokeWidth="10" />
      <rect x="-300" y="-580" width="600" height="1160" rx="44" fill="#eef1f5" />
      {children}
    </g>
  </S>
);
/** объявление на маркетплейсе + поток сообщений (n = сколько) */
export const PhoneListing: React.FC<{n?: number}> = ({n = 0}) => {
  const f = useCurrentFrame();
  const msgs = ['Still available? 🙏', "I'll take it!", 'Can I come now?', 'Is the dollhouse sold??', 'Cash ok? On my way 🚗'];
  return (
    <PhoneShell sh={n > 0 ? Math.sin(f * 2.2) * 4 : 0}>
      <rect x="-300" y="-580" width="600" height="110" fill="#2f5fa8" />
      <text x="0" y="-505" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#fff">Marketplace</text>
      <rect x="-270" y="-450" width="540" height="420" rx="20" fill="#5d5448" />
      <path d="M-270 -230 q270 -60 540 0 V-30 H-270Z" fill="#9a958c" />
      <Dollhouse x={-80} y={-90} s={0.5} fixed={1} />
      <circle cx="170" cy="-260" r="50" fill="#e2b391" stroke={O} strokeWidth="6" /><path d="M120 -300 q50 -60 100 0" fill="#d4622c" stroke={O} strokeWidth="6" />
      <text x="-270" y="40" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#111">Rescued from the curb.</text>
      <text x="-270" y="88" fontFamily="Rubik" fontWeight="700" fontSize="30" fill="#333">Restored by a dad &amp; his 7-year-old</text>
      <text x="-270" y="130" fontFamily="Rubik" fontWeight="700" fontSize="30" fill="#333">for Christmas 🎄</text>
      {msgs.slice(0, n).map((m, i) => (
        <g key={i} transform={`translate(0,${190 + i * 76})`}>
          <rect x="-270" y="-34" width="540" height="62" rx="20" fill="#fff" stroke="#cdd5df" strokeWidth="3" />
          <text x="-245" y="8" fontFamily="Rubik" fontWeight="700" fontSize="30" fill="#111">💬 {m}</text>
        </g>
      ))}
    </PhoneShell>
  );
};
/** сообщение от соседей Хендерсонов */
export const PhoneHendersons: React.FC = () => (
  <PhoneShell>
    <rect x="-300" y="-580" width="600" height="110" fill="#dfe5ec" />
    <text x="0" y="-505" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#111">Hendersons 🏠</text>
    <g transform="translate(-270,-380)">
      <rect width="460" height="180" rx="34" fill="#dfe5ec" />
      <text x="30" y="70" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#111">Glad someone could</text>
      <text x="30" y="120" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#111">use it! Merry</text>
      <text x="30" y="166" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#111">Christmas, Ray 🎄</text>
    </g>
    <g transform="translate(-10,-150)">
      <rect width="280" height="80" rx="30" fill="#2f8cff" />
      <text x="140" y="54" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#fff">Thank you! 🙏</text>
    </g>
  </PhoneShell>
);
/** цифра «4», выведенная пальцем на инее окна */
export const FrostDigit: React.FC<{text: string; k?: number; x?: number; y?: number}> = ({text, k = 1, x = 360, y = 1000}) => (
  <g opacity={k}>
    <text x={x} y={y} textAnchor="middle" fontFamily="PatrickHand" fontSize="420" fill="#0b1020" opacity=".55" stroke="#ffffff" strokeWidth="6" strokeOpacity=".5">{text}</text>
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${x - 60 + rand(i) * 120} ${y - 10 + rand(i + 3) * 40} v${40 + rand(i + 7) * 60}`} stroke="#0b1020" strokeOpacity=".35" strokeWidth="8" strokeLinecap="round" />)}
  </g>
);

/** двор ночью (как в Ep 3), но внедорожник уезжает: suvX, габариты горят */
export const NightYardLeaving: React.FC<{suvX: number}> = ({suvX}) => (
  <>
    <rect width="1080" height="1920" fill="#16203a" />
    <circle cx="880" cy="300" r="60" fill="#f4f1e0" opacity=".85" />
    <rect x="0" y="1080" width="1080" height="840" fill="#cfd9e6" />
    <path d="M0 1080 q270 -40 540 0 q270 40 540 0" fill="#dfe7f0" />
    <rect x="120" y="560" width="16" height="560" fill="#3a3f48" /><circle cx="128" cy="560" r="26" fill="#ffe7a8" />
    <path d="M128 580 L20 1120 H240 Z" fill="#ffe7a8" opacity=".18" />
    <SUVBack x={suvX} y={1110} s={0.8} />
    {Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={520 + (i % 2) * 50 - i * 30} cy={1260 + i * 80} rx={26 + i * 3} ry={12 + i * 2} fill="#7d8fa6" />)}
  </>
);
const SUVBack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <path d="M-280 0 V-260 Q-280 -330 -200 -340 H200 Q280 -330 280 -260 V0 Z" fill="#111317" />
    <rect x="-220" y="-310" width="440" height="120" rx="14" fill="#1d2633" />
    <rect x="-270" y="-170" width="90" height="50" rx="10" fill="#ff3a3a" style={{filter: 'drop-shadow(0 0 20px #ff3a3a)'}} />
    <rect x="180" y="-170" width="90" height="50" rx="10" fill="#ff3a3a" style={{filter: 'drop-shadow(0 0 20px #ff3a3a)'}} />
    <rect x="-80" y="-110" width="160" height="50" fill="#2a2d33" />
    <rect x="-300" y="-20" width="600" height="40" rx="10" fill="#222" />
  </g>
);
