import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from '../lib/anim';
import {CanSvg, KidDrawing, MedalSmall} from './sets';

const O = '#262421';
const S: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>
);

/** Рука Рэя (грубая, обгрызенные ногти). side: 'l' | 'r', кисть смотрит вверх. */
export const BigHand: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; skin?: string; palm?: boolean}> = ({x, y, s = 1, rot = 0, flip, skin = '#e2b391', palm}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
    <path d="M-120 420 L-90 40 Q-90 -10 -40 -20 L60 -20 Q110 -10 110 40 L130 420 Z" fill={skin} stroke={O} strokeWidth="9" />
    {[[-75, -20, -260], [-25, -30, -320], [25, -30, -330], [72, -20, -280]].map(([fx, by, ty], i) => (
      <g key={i}>
        <path d={`M${fx - 24} ${by} L${fx - 22} ${ty + 30} Q${fx} ${ty - 6} ${fx + 22} ${ty + 30} L${fx + 24} ${by}`} fill={skin} stroke={O} strokeWidth="8" strokeLinejoin="round" />
        {!palm ? <path d={`M${fx - 13} ${ty + 34} q13 -8 26 0 v14 h-26z`} fill="#f1d6c6" stroke={O} strokeWidth="4" /> : null}
        <path d={`M${fx - 12} ${ty + 120} q12 6 24 0 M${fx - 12} ${ty + 200} q12 6 24 0`} stroke="#9e6d4d" strokeWidth="4" fill="none" />
      </g>
    ))}
    <path d="M-95 120 Q-200 60 -230 -40 Q-240 -80 -200 -80 Q-160 -40 -90 20" fill={skin} stroke={O} strokeWidth="8" strokeLinejoin="round" />
    {palm ? <path d="M-60 120 q60 50 140 10 M-40 220 q70 -20 130 20" stroke="#a8714c" strokeWidth="5" fill="none" /> : <path d="M-50 60 q20 30 50 0 q30 30 60 0" stroke="#7a4f37" strokeWidth="3" fill="none" opacity=".5" />}
    <g fill="#4a3a2a" opacity=".5">{[[-60, 150], [10, 180], [60, 120], [-20, 250]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="4" />)}</g>
  </g>
);

/** Кабриолет вид сбоку */
export const Convertible: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y + Math.sin(f / 3) * 2}) scale(${s})`}>
      {children}
      <path d="M-420 -60 Q-400 -150 -260 -160 L-120 -170 L-60 -250 L10 -250 L-10 -170 L300 -160 Q420 -150 430 -60 L430 20 L-420 20 Z" fill="#f4f4f6" stroke={O} strokeWidth="9" strokeLinejoin="round" />
      <path d="M-60 -250 L10 -250 L-10 -170" fill="#bfe3f2" stroke={O} strokeWidth="7" opacity=".8" />
      <path d="M-400 -80 H420" stroke="#d1d1d8" strokeWidth="8" />
      <rect x="380" y="-110" width="50" height="30" rx="8" fill="#ffd36b" stroke={O} strokeWidth="5" />
      <rect x="-425" y="-110" width="30" height="30" rx="8" fill="#e44" stroke={O} strokeWidth="5" />
      {[-260, 260].map((wx, i) => (
        <g key={i} transform={`translate(${wx},20) rotate(${f * 25})`}>
          <circle r="80" fill="#222" stroke={O} strokeWidth="8" /><circle r="45" fill="#c9c9cf" stroke={O} strokeWidth="5" />
          {[0, 72, 144, 216, 288].map((a) => <rect key={a} x="-5" y="-42" width="10" height="38" fill="#8a8a92" transform={`rotate(${a})`} />)}
        </g>
      ))}
    </g>
  );
};

/** Грузовик спереди (летит на камеру) */
export const TruckFront: React.FC<{glare: number}> = ({glare}) => (
  <S>
    <g transform="translate(540,1180)">
      <rect x="-420" y="-640" width="840" height="560" rx="40" fill="#b8352f" stroke={O} strokeWidth="12" />
      <rect x="-360" y="-590" width="720" height="260" rx="20" fill="#2c3e57" stroke={O} strokeWidth="10" />
      <path d="M-340 -570 L-120 -570 L-300 -350 L-340 -350z" fill="#fff" opacity=".18" />
      <rect x="-440" y="-80" width="880" height="330" rx="30" fill="#c9c9cf" stroke={O} strokeWidth="12" />
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={-300 + i * 68} y="-50" width="36" height="250" rx="10" fill="#8a8a92" stroke={O} strokeWidth="5" />)}
      {[-330, 330].map((hx) => (
        <g key={hx}>
          <circle cx={hx} cy="80" r="70" fill="#fff8d6" stroke={O} strokeWidth="10" />
          <circle cx={hx} cy="80" r={120 + glare * 400} fill="#fff6c8" opacity={0.25 + glare * 0.5} />
        </g>
      ))}
      <rect x="-460" y="250" width="920" height="90" rx="20" fill="#4a4a50" stroke={O} strokeWidth="10" />
      <rect x="-200" y="-300" width="400" height="60" rx="10" fill="#e8e3c9" stroke={O} strokeWidth="6" />
    </g>
  </S>
);

/** Потолок для POV пробуждения */
export const Ceiling: React.FC = () => (
  <S>
    <rect width="1080" height="1920" fill="#cfc8b4" />
    <ellipse cx="380" cy="700" rx="260" ry="160" fill="#c2a66a" opacity=".55" />
    <ellipse cx="420" cy="720" rx="150" ry="90" fill="#b08f4f" opacity=".5" />
    <path d="M700 300 l80 200 l-40 160 l90 220" stroke="#a49c86" strokeWidth="6" fill="none" />
    <line x1="560" y1="0" x2="560" y2="880" stroke={O} strokeWidth="8" />
    <rect x="530" y="880" width="60" height="70" fill="#8a8a8a" stroke={O} strokeWidth="6" />
    <ellipse cx="560" cy="1010" rx="70" ry="85" fill="#fff9d8" stroke={O} strokeWidth="7" />
    <circle cx="560" cy="1010" r="260" fill="#fff6c8" opacity=".25" />
  </S>
);

/* ---------- Вставки (инсерты) ---------- */
export const InsertBG: React.FC<{c?: string; children?: React.ReactNode}> = ({c = '#7b6a58', children}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${c} 0%, #2b241e 120%)`}}>{children}</AbsoluteFill>
);

export const Certificate: React.FC = () => (
  <S>
    <rect x="70" y="420" width="940" height="1000" fill="#6b4f37" stroke={O} strokeWidth="10" />
    <rect x="120" y="470" width="840" height="680" fill="#f7efd8" stroke="#c9a24a" strokeWidth="14" />
    <text x="540" y="600" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="58" fill="#7a5a1e">MICHIGAN STATE FAIR</text>
    <text x="540" y="760" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="120" fill="#c4521f">1st PLACE</text>
    <text x="540" y="860" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="70" fill="#7a5a1e">BAKING</text>
    <text x="540" y="1040" textAnchor="middle" fontFamily="PatrickHand" fontSize="84" fill="#2f5fa8">Dana Kowalski</text>
    <line x1="300" y1="1065" x2="780" y2="1065" stroke="#7a5a1e" strokeWidth="4" />
    <g transform="translate(860,1230) scale(2.4)"><MedalSmall x={0} y={0} /></g>
  </S>
);

export const DustOutline: React.FC = () => (
  <S>
    <rect x="0" y="900" width="1080" height="1020" fill="#a59a82" />
    {Array.from({length: 260}).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={900 + rand(i + 300) * 1020} r={2 + rand(i + 7) * 4} fill="#8f846c" opacity=".6" />)}
    <rect x="300" y="1150" width="480" height="380" rx="30" fill="#cbbf9f" />
    <rect x="300" y="1150" width="480" height="380" rx="30" fill="none" stroke="#e8dcc0" strokeWidth="6" strokeDasharray="14 10" />
    <rect x="820" y="1300" width="160" height="200" rx="16" fill="#b9a27d" stroke={O} strokeWidth="7" />
    {[0, 1, 2].map((i) => <circle key={i} cx={860 + i * 40} cy="1330" r="14" fill="#7a6a52" stroke={O} strokeWidth="4" />)}
  </S>
);

export const PawnTicket: React.FC = () => (
  <S>
    <g transform="translate(540,880) rotate(-6)">
      <path d="M-380 -330 L380 -330 L375 330 L-385 335 Z" fill="#fbf3dc" stroke={O} strokeWidth="9" />
      <path d="M-300 -330 l40 30 M200 330 l30 -20 M-385 0 l60 10" stroke="#d8ccb0" strokeWidth="6" />
      <text x="0" y="-230" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="74" fill="#2b2b2b">EARL'S PAWN</text>
      <text x="0" y="-150" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="46" fill="#777">Ticket #2291</text>
      <line x1="-320" y1="-110" x2="320" y2="-110" stroke="#bbb" strokeWidth="4" strokeDasharray="12 8" />
      <text x="-320" y="-30" fontFamily="PatrickHand" fontSize="58" fill="#1f3f7a">Stand mixer + attachments</text>
      <text x="-320" y="60" fontFamily="Rubik" fontWeight="800" fontSize="64" fill="#c23b3b">$40</text>
      <text x="-320" y="160" fontFamily="Rubik" fontWeight="800" fontSize="52" fill="#2b2b2b">Redeem by</text>
      <text x="40" y="160" fontFamily="Rubik" fontWeight="800" fontSize="52" fill="#c23b3b">Dec 28</text>
      <rect x="120" y="210" width="220" height="90" rx="10" fill="none" stroke="#c23b3b" strokeWidth="6" transform="rotate(-8 230 255)" />
      <text x="230" y="272" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#c23b3b" transform="rotate(-8 230 255)">PAWNED</text>
    </g>
    <BigHand x={300} y={1500} s={1.2} rot={18} />
  </S>
);

export const NoodleCup: React.FC<{x: number; y: number; s?: number; steam?: boolean}> = ({x, y, s = 1, steam}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {steam ? [0, 1, 2].map((i) => <path key={i} d={`M${-40 + i * 40} -150 q-20 -40 0 -80 q20 -40 0 -80`} stroke="#fff" strokeWidth="10" fill="none" opacity={0.35 + 0.25 * Math.sin((f + i * 10) / 6)} transform={`translate(0,${-((f * 2 + i * 30) % 40)})`} />) : null}
      <path d="M-110 -150 L-80 0 L80 0 L110 -150 Z" fill="#f3f0e8" stroke={O} strokeWidth="8" />
      <path d="M-104 -120 L104 -120 L96 -80 L-96 -80Z" fill="#e85d3a" />
      <text x="0" y="-88" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#fff">NOODLES</text>
      <ellipse cx="0" cy="-150" rx="110" ry="22" fill="#e9c77a" stroke={O} strokeWidth="6" />
      <path d="M-70 -155 q20 10 40 0 q20 -10 40 0 q20 10 40 0" stroke="#c99a3a" strokeWidth="6" fill="none" />
    </g>
  );
};

export const FridgeInside: React.FC<{light?: number}> = ({light = 1}) => (
  <S>
    <rect width="1080" height="1920" fill="#e9ecec" />
    <rect x="80" y="200" width="920" height="1500" fill="#f8fbff" stroke={O} strokeWidth="10" />
    {[560, 960, 1340].map((y) => <rect key={y} x="80" y={y} width="920" height="20" fill="#cfe3ee" stroke={O} strokeWidth="5" />)}
    <AbsoluteFillSvg c={`rgba(255,250,220,${0.25 * light})`} />
    <g transform="translate(600,1340)">
      <path d="M-60 0 L-60 -260 Q-60 -300 -30 -310 L-25 -360 L25 -360 L30 -310 Q60 -300 60 -260 L60 0Z" fill="#e8e1d6" stroke={O} strokeWidth="8" opacity=".95" />
      <path d="M-60 -40 L60 -40 L60 0 L-60 0Z" fill="#c23b3b" opacity=".85" />
      <rect x="-45" y="-200" width="90" height="70" fill="#c23b3b" stroke={O} strokeWidth="4" />
      <text x="0" y="-155" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#fff">KETCHUP</text>
      <rect x="-30" y="-400" width="60" height="44" rx="8" fill="#f2f2f2" stroke={O} strokeWidth="6" />
    </g>
    <circle cx="300" cy="900" r="6" fill="#b5c2c8" /><circle cx="860" cy="1250" r="8" fill="#b5c2c8" />
  </S>
);
const AbsoluteFillSvg: React.FC<{c: string}> = ({c}) => <rect x="80" y="200" width="920" height="1500" fill={c} />;

export const CanInsert: React.FC = () => (
  <S>
    <g transform="translate(540,1680) scale(6)">
      <rect x="-28" y="-110" width="56" height="110" rx="8" fill="#c23b3b" stroke={O} strokeWidth="4" />
      <rect x="-28" y="-92" width="56" height="58" fill="#f4e7c0" stroke={O} strokeWidth="2" />
      <text x="0" y="-70" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="9" fill="#c23b3b">COLD</text>
      <text x="0" y="-50" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#1d1d1d">BEER</text>
      <text x="0" y="-38" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="8" fill="#333">5% ALC/VOL</text>
      <text x="0" y="-14" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="9" fill="#fff">MI 10¢</text>
      <ellipse cx="0" cy="-110" rx="28" ry="7" fill="#c9c9c9" stroke={O} strokeWidth="3" />
    </g>
    <rect x="300" y="700" width="480" height="150" rx="18" fill="#fff" stroke={O} strokeWidth="8" />
    <text x="540" y="805" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="96" fill="#c23b3b">BEER 🍺</text>
  </S>
);

/** Крышка бачка с заначкой */
export const TankLid: React.FC<{open: number}> = ({open}) => (
  <S>
    <rect x="160" y="900" width="760" height="760" rx="30" fill="#f1f1ee" stroke={O} strokeWidth="10" />
    <rect x="200" y="930" width="680" height={open > 0.05 ? 140 : 0} rx="16" fill="#7fa6b8" stroke={O} strokeWidth="6" />
    {open > 0.05 ? <><path d="M560 1000 v-60 M520 940 h80" stroke="#8a8f93" strokeWidth="14" strokeLinecap="round" /><circle cx="380" cy="990" r="34" fill="#c9c9cf" stroke={O} strokeWidth="6" /></> : null}
    <rect x="230" y="1150" width="90" height="34" rx="10" fill="#c4c9cc" stroke={O} strokeWidth="6" />
    <path d="M200 1660 h680 l-60 260 h-560z" fill="#ececea" stroke={O} strokeWidth="10" />
    <g transform={`translate(540,${880 - open * 420}) rotate(${-open * 8})`}>
      <rect x="-420" y="-80" width="840" height="150" rx="30" fill="#e6e6e1" stroke={O} strokeWidth="10" />
      {open > 0.5 ? (<g transform="translate(-20,140)">
        <rect x="-210" y="-60" width="420" height="240" rx="12" fill="#dfe8ee" stroke={O} strokeWidth="6" opacity=".9" />
        <rect x="-250" y="-70" width="120" height="40" fill="#d7c48a" opacity=".85" transform="rotate(-12)" /><rect x="140" y="-80" width="120" height="40" fill="#d7c48a" opacity=".85" transform="rotate(12)" />
        <rect x="-170" y="-20" width="230" height="110" rx="6" fill="#8fbf7a" stroke={O} strokeWidth="5" transform="rotate(-6)" />
        <text x="-55" y="50" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="54" fill="#2d5a2a" transform="rotate(-6)">$1</text>
        <rect x="20" y="10" width="160" height="90" rx="6" fill="#f6e7a0" stroke={O} strokeWidth="5" transform="rotate(8)" />
        <text x="100" y="66" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="26" fill="#a3471f" transform="rotate(8)">LOTTO</text>
        {[[-120, 130], [-60, 140], [10, 135]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="22" fill="#c9c9cf" stroke={O} strokeWidth="5" />)}
      </g>) : null}
    </g>
  </S>
);

export const MoneyPalm: React.FC = () => (
  <S>
    <BigHand x={540} y={1450} s={1.6} palm />
    <rect x="330" y="1020" width="330" height="150" rx="8" fill="#8fbf7a" stroke={O} strokeWidth="7" transform="rotate(-10 495 1095)" />
    <rect x="380" y="1060" width="320" height="150" rx="8" fill="#9fcf8a" stroke={O} strokeWidth="7" transform="rotate(6 540 1135)" />
    <text x="540" y="1160" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="70" fill="#2d5a2a" transform="rotate(6 540 1135)">$1</text>
    {[[430, 1260], [520, 1280], [600, 1250], [480, 1320], [660, 1300]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="34" fill={i % 2 ? '#d4a95a' : '#c9c9cf'} stroke={O} strokeWidth="6" />)}
  </S>
);

export const Receipt: React.FC<{y: number; text: string}> = ({y, text}) => (
  <g transform={`translate(540,${y})`}>
    <path d="M-150 0 L150 0 L150 360 l-25 20 l-25 -20 l-25 20 l-25 -20 l-25 20 l-25 -20 l-25 20 l-25 -20 l-25 20 l-25 -20 l-25 20 l-25 -20 V0Z" fill="#fff" stroke={O} strokeWidth="7" />
    <text x="0" y="70" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#555">FreshWay</text>
    <text x="0" y="130" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#777">43 CANS</text>
    <text x="0" y="250" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="96" fill="#1d6b37">{text}</text>
  </g>
);

export const Groceries: React.FC<{n: number}> = ({n}) => (
  <g>
    {n > 0 ? <g transform="translate(180,1380)"><rect x="-110" y="-150" width="220" height="150" rx="50" fill="#d9a35a" stroke={O} strokeWidth="7" /><path d="M-80 -110 q80 -30 160 0" stroke="#b47f3a" strokeWidth="6" fill="none" /><text x="0" y="-50" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#6b4a1e">BREAD</text></g> : null}
    {n > 1 ? <g transform="translate(410,1380)"><rect x="-70" y="-170" width="140" height="170" rx="14" fill="#f1e1b0" stroke={O} strokeWidth="7" /><rect x="-70" y="-190" width="140" height="40" rx="10" fill="#c23b3b" stroke={O} strokeWidth="6" /><text x="0" y="-70" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#8a5a1e">PEANUT</text></g> : null}
    {n > 2 ? <g transform="translate(620,1380)">{[0, 1, 2].map((i) => <path key={i} d={`M${-70 + i * 22} -20 q40 -140 120 -150`} stroke={O} strokeWidth="38" fill="none" strokeLinecap="round" />)}{[0, 1, 2].map((i) => <path key={i} d={`M${-70 + i * 22} -20 q40 -140 120 -150`} stroke="#ffd23f" strokeWidth="26" fill="none" strokeLinecap="round" />)}</g> : null}
    {n > 3 ? <g transform="translate(860,1380)"><path d="M-80 0 V-230 l40 -60 h80 l40 60 V0Z" fill="#fafafa" stroke={O} strokeWidth="7" /><rect x="-80" y="-170" width="160" height="80" fill="#3fa0e0" /><text x="0" y="-117" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="38" fill="#fff">MILK</text></g> : null}
  </g>
);

export const PlateOne: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x},1530)`}>
    <ellipse rx="170" ry="50" fill="#f6f6f2" stroke={O} strokeWidth="7" />
    <path d="M-110 -10 L20 -60 L60 0 L-60 20Z" fill="#e9c27a" stroke={O} strokeWidth="6" /><path d="M-100 -4 L20 -48 L50 -4" stroke="#a86b2a" strokeWidth="8" fill="none" />
    <path d="M40 10 q60 -70 120 -60" stroke={O} strokeWidth="30" fill="none" strokeLinecap="round" /><path d="M40 10 q60 -70 120 -60" stroke="#ffd23f" strokeWidth="20" fill="none" strokeLinecap="round" />
  </g>
);
export const NoteCard: React.FC = () => (
  <g><rect x="-80" y="-50" width="160" height="100" fill="#fff59d" stroke={O} strokeWidth="5" /><text x="0" y="14" textAnchor="middle" fontFamily="PatrickHand" fontSize="44" fill="#333">Eat. – R.</text></g>
);
export const PlatesNote: React.FC = () => (
  <g>
    <PlateOne x={300} /><PlateOne x={700} />
    <g transform="translate(500,1460) rotate(-6)"><NoteCard /></g>
  </g>
);

export const NoteInsert: React.FC = () => (
  <S>
    <rect y="0" width="1080" height="1920" fill="#a7825a" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M0 ${200 * i + 40} q540 30 1080 0`} stroke="#8f6c47" strokeWidth="6" fill="none" />)}
    <g transform="translate(540,900) rotate(-5)"><rect x="-340" y="-230" width="680" height="460" fill="#fff59d" stroke={O} strokeWidth="9" />
      <text x="0" y="40" textAnchor="middle" fontFamily="PatrickHand" fontSize="190" fill="#333">Eat. – R.</text></g>
  </S>
);

export const PhoneScreen: React.FC<{ring: boolean}> = ({ring}) => {
  const f = useCurrentFrame();
  const sh = ring ? Math.sin(f * 2.2) * 6 : 0;
  return (
    <S>
      <g transform={`translate(${540 + sh},960) rotate(${sh / 3})`}>
        <rect x="-300" y="-560" width="600" height="1120" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-270" y="-520" width="540" height="1040" rx="44" fill="#1c2733" />
        <circle cx="0" cy="-300" r="110" fill="#3a4b5e" /><text x="0" y="-265" textAnchor="middle" fontSize="110">🎲</text>
        <text x="0" y="-110" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="88" fill="#fff">VINCE</text>
        <text x="0" y="-40" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#9fb0c4">incoming call…</text>
        <circle cx="-150" cy="330" r="70" fill="#e5484d" /><circle cx="150" cy="330" r="70" fill="#30a46c" />
        <path d="M-185 330 h70 M150 300 v60 M120 330 h60" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
      </g>
      <BigHand x={540 + sh} y={1500} s={1.3} rot={0} />
    </S>
  );
};

/** Пластиковый мешок с банками */
export const CanBag: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-150 0 Q-190 -220 -80 -330 L-40 -380 L40 -380 L80 -330 Q190 -220 150 0 Z" fill="#2f3036" stroke={O} strokeWidth="8" />
    <path d="M-120 -60 q40 -30 80 0 M20 -200 q40 -30 70 10" stroke="#55565e" strokeWidth="6" fill="none" />
    <g transform="translate(-30,-360) rotate(-15)"><CanSvg c={1} s={0.8} /></g><g transform="translate(40,-350) rotate(18)"><CanSvg c={0} s={0.8} /></g>
  </g>
);

export const Cushions: React.FC<{what: 'couch' | 'mattress' | 'coffee'}> = ({what}) => (
  <S>
    <rect width="1080" height="1920" fill={what === 'mattress' ? '#8b8a9c' : what === 'coffee' ? '#c8b98f' : '#6b6f4e'} />
    {what === 'couch' ? (<>
      <rect x="80" y="900" width="920" height="420" rx="50" fill="#7c805c" stroke={O} strokeWidth="9" />
      <g transform="translate(560,700) rotate(-25)"><rect x="-260" y="-100" width="520" height="200" rx="60" fill="#8a8e66" stroke={O} strokeWidth="9" /></g>
      {[[300, 1100], [700, 1150], [520, 1230]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="16" fill="#5a5d40" />)}
    </>) : what === 'mattress' ? (<>
      <g transform="translate(540,1000) rotate(-14)"><rect x="-460" y="-300" width="920" height="600" rx="40" fill="#e8e3f0" stroke={O} strokeWidth="9" />
        {Array.from({length: 5}).map((_, i) => <circle key={i} cx={-320 + i * 160} cy="0" r="10" fill="#b8b0c8" />)}<ellipse cx="100" cy="120" rx="120" ry="60" fill="#d8c79a" opacity=".6" /></g>
    </>) : (<>
      <g transform="translate(540,1150)"><rect x="-200" y="-360" width="400" height="460" rx="30" fill="#5d3a26" stroke={O} strokeWidth="9" />
        <rect x="-200" y="-220" width="400" height="170" fill="#e8d6b0" /><text x="0" y="-115" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="70" fill="#5d3a26">COFFEE</text>
        <ellipse cx="0" cy="-360" rx="200" ry="40" fill="#3a2418" stroke={O} strokeWidth="8" /></g>
    </>)}
  </S>
);

/** Дорога в перспективе (машина едет на камеру): океан слева, горы справа, закат */
export const RoadFront: React.FC<{t: number}> = ({t}) => (
  <S>
    <defs>
      <linearGradient id="rfsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2a6b" /><stop offset=".45" stopColor="#c0457a" /><stop offset=".8" stopColor="#ff8a4c" /><stop offset="1" stopColor="#ffd17a" /></linearGradient>
      <linearGradient id="rfsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9f6a" /><stop offset=".25" stopColor="#7a4f8f" /><stop offset="1" stopColor="#2a2f63" /></linearGradient>
    </defs>
    <rect width="1080" height="1000" fill="url(#rfsky)" />
    <circle cx="300" cy="900" r="150" fill="#ffe7a1" /><circle cx="300" cy="900" r="240" fill="#ffd27a" opacity=".25" />
    <path d="M520 1000 L700 700 L820 820 L940 640 L1080 760 L1080 1000Z" fill="#5a3a6e" />
    <path d="M560 1000 L760 830 L900 900 L1080 820 L1080 1000Z" fill="#7b4a78" />
    <rect y="980" width="1080" height="940" fill="url(#rfsea)" />
    {Array.from({length: 16}).map((_, i) => <rect key={i} x={40 + ((i * 97 + t * 0.5) % 420)} y={1000 + (i % 8) * 50} width={50 + (i % 3) * 25} height="5" rx="2" fill="#ffd9a0" opacity=".45" />)}
    {/* склон и дорога */}
    <path d="M540 990 L1080 1150 L1080 1920 L-200 1920 Z" fill="#7b5a4a" />
    <path d="M520 990 L560 990 L1080 1650 L1080 1920 L-120 1920 Z" fill="#3b3540" stroke={O} strokeWidth="6" />
    {Array.from({length: 7}).map((_, i) => {
      const k = ((i / 7 + t / 60) % 1); const y = 995 + Math.pow(k, 2.2) * 1000; const w = 4 + k * 40; const h = 8 + k * 120;
      const x = 540 + (y - 990) * 0.06;
      return <path key={i} d={`M${x - w / 2} ${y} h${w} l${w * 0.3} ${h} h${-w * 1.6}z`} fill="#f1d36b" />;
    })}
    {/* отбойник слева */}
    <path d="M520 990 L-120 1560" stroke="#c9c4c9" strokeWidth="18" />
    <path d="M520 990 L-120 1560" stroke={O} strokeWidth="4" />
    {Array.from({length: 8}).map((_, i) => {
      const k = ((i / 8 + t / 60) % 1); const y = 995 + Math.pow(k, 2.2) * 560; const x = 520 - (y - 990) * 1.12;
      return <rect key={i} x={x - 2 - k * 6} y={y} width={4 + k * 12} height={14 + k * 80} fill="#a8a3a8" stroke={O} strokeWidth="2" />;
    })}
  </S>
);

/** Кабриолет спереди. cx — центр, y — низ бампера, s — масштаб. Рисуется ПОВЕРХ водителя (стекло полупрозрачное). */
export const ConvertibleFront: React.FC<{cx: number; y: number; s?: number; glass?: boolean}> = ({cx, y, s = 1, glass = true}) => (
  <S>
    <g transform={`translate(${cx},${y}) scale(${s})`}>
      {glass ? (<>
        <path d="M-330 -560 L330 -560 L380 -400 L-380 -400 Z" fill="#cfeaf7" opacity=".28" stroke="#d9d9de" strokeWidth="16" strokeLinejoin="round" />
        <path d="M-330 -560 L330 -560 L380 -400 L-380 -400 Z" fill="none" stroke={O} strokeWidth="6" strokeLinejoin="round" />
        <path d="M-280 -545 L-160 -545 L-250 -415 L-340 -415Z" fill="#fff" opacity=".25" />
      </>) : null}
      {/* руль */}
      <ellipse cx="-150" cy="-410" rx="120" ry="34" fill="none" stroke="#2b2b2b" strokeWidth="22" />
      <ellipse cx="-150" cy="-410" rx="120" ry="34" fill="none" stroke={O} strokeWidth="4" />
      {/* капот и корпус */}
      <path d="M-420 -400 Q-460 -300 -470 -180 L-470 -40 Q-470 0 -430 0 L430 0 Q470 0 470 -40 L470 -180 Q460 -300 420 -400 Z" fill="#f4f4f6" stroke={O} strokeWidth="9" strokeLinejoin="round" />
      <path d="M-380 -395 Q0 -360 380 -395 L420 -240 Q0 -200 -420 -240Z" fill="#e6e6ec" />
      <path d="M0 -390 L0 -230" stroke="#d1d1d8" strokeWidth="6" />
      {/* фары */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${k * 300} -200 q${k * 110} -10 ${k * 140} 40 q${-k * 40} 50 ${-k * 140} 40 z`} fill="#fff6c8" stroke={O} strokeWidth="7" />
          <circle cx={k * 365} cy="-172" r="18" fill="#fff" />
        </g>
      ))}
      {/* решётка */}
      <rect x="-210" y="-190" width="420" height="110" rx="40" fill="#2f2f36" stroke={O} strokeWidth="8" />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={-170 + i * 57} y1="-175" x2={-170 + i * 57} y2="-95" stroke="#8a8a92" strokeWidth="6" />)}
      <rect x="-90" y="-60" width="180" height="44" rx="6" fill="#f2e6a8" stroke={O} strokeWidth="5" />
      <text x="0" y="-28" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#333">BOSS 1</text>
      {/* колёса снизу */}
      {[-1, 1].map((k) => <rect key={k} x={k * 360 - 60} y="-10" width="120" height="70" rx="20" fill="#1c1c1f" stroke={O} strokeWidth="7" />)}
      <ellipse cx="0" cy="70" rx="520" ry="30" fill="#000" opacity=".25" />
    </g>
  </S>
);
