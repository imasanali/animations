import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from '../lib/anim';

/** Все фоны: SVG 1080×1920. blur — «глубина резкости» как в референсе. */
export const BG: React.FC<{blur?: number; children: React.ReactNode; tint?: string}> = ({blur = 0, children, tint}) => (
  <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg>
    {tint ? <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} /> : null}
  </AbsoluteFill>
);

const O = '#262421';

/* ---------------- A. Шоссе у океана на закате ---------------- */
export const MalibuRoad: React.FC<{scroll?: number}> = ({scroll = 0}) => {
  const m = (k: number) => -((scroll * k) % 2160);
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a6b" /><stop offset=".35" stopColor="#c0457a" /><stop offset=".62" stopColor="#ff8a4c" /><stop offset=".8" stopColor="#ffd17a" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9f6a" /><stop offset=".15" stopColor="#7a4f8f" /><stop offset="1" stopColor="#2a2f63" /></linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#sky)" />
      <circle cx="560" cy="900" r="170" fill="#ffe7a1" opacity=".95" />
      <circle cx="560" cy="900" r="260" fill="#ffd27a" opacity=".25" />
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${m(0.15) + k * 2160},0)`}>
          <path d="M0 960 L180 700 L330 840 L520 620 L700 860 L860 720 L1080 960 L1300 760 L1500 880 L1700 650 L1900 900 L2160 960 Z" fill="#5a3a6e" opacity=".85" />
          <path d="M0 960 L250 820 L420 900 L640 780 L900 930 L1100 960 L1400 840 L1650 930 L1900 820 L2160 960 Z" fill="#7b4a78" />
        </g>
      ))}
      <rect y="960" width="1080" height="420" fill="url(#sea)" />
      {Array.from({length: 26}).map((_, i) => (
        <rect key={i} x={((i * 157 + scroll * 0.3) % 1180) - 100} y={980 + (i % 9) * 42} width={60 + (i % 4) * 30} height="4" rx="2" fill="#ffd9a0" opacity=".45" />
      ))}
      <rect y="1380" width="1080" height="80" fill="#6b4a3a" />
      <rect y="1455" width="1080" height="465" fill="#3b3540" />
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${(m(1.4) % 1080) + k * 1080},0)`}>
          {Array.from({length: 6}).map((_, i) => <rect key={i} x={i * 180} y="1660" width="110" height="16" fill="#f1d36b" />)}
          {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={i * 120} y="1395" width="12" height="70" fill="#a8a3a8" stroke={O} strokeWidth="3" /></g>)}
          <rect x="0" y="1400" width="1080" height="22" fill="#c9c4c9" stroke={O} strokeWidth="3" />
        </g>
      ))}
    </>
  );
};

/* ---------------- B. Спальня ---------------- */
export const Bedroom: React.FC = () => (
  <>
    <defs>
      <pattern id="wp" width="90" height="90" patternUnits="userSpaceOnUse">
        <rect width="90" height="90" fill="#b9ad8f" /><path d="M45 10 q10 15 0 30 q-10 -15 0 -30" fill="#a59878" /><circle cx="10" cy="70" r="5" fill="#a59878" />
      </pattern>
    </defs>
    <rect width="1080" height="1920" fill="url(#wp)" />
    <path d="M700 300 q60 40 30 120 q-40 60 20 140" stroke="#8a7d60" strokeWidth="6" fill="none" opacity=".6" />
    <path d="M120 200 l40 90 l-20 40" stroke="#8a7d60" strokeWidth="5" fill="none" opacity=".5" />
    <ellipse cx="300" cy="520" rx="120" ry="70" fill="#8f8058" opacity=".35" />
    {/* окно со снегом */}
    <rect x="610" y="420" width="380" height="460" fill="#cfd9e6" stroke={O} strokeWidth="8" />
    <rect x="630" y="440" width="340" height="420" fill="#9fb3cc" />
    <path d="M630 760 q90 -40 170 0 q90 40 170 -10 v110 h-340z" fill="#eef3f8" />
    <line x1="800" y1="440" x2="800" y2="860" stroke={O} strokeWidth="8" /><line x1="630" y1="650" x2="970" y2="650" stroke={O} strokeWidth="8" />
    <path d="M590 410 h420 l-30 30 h-360z" fill="#6d5a45" stroke={O} strokeWidth="6" />
    <rect x="600" y="880" width="400" height="26" fill="#d7ccb4" stroke={O} strokeWidth="5" />
    {/* дверь */}
    <rect x="80" y="560" width="300" height="760" fill="#8a6a4a" stroke={O} strokeWidth="8" />
    <rect x="115" y="600" width="230" height="300" rx="6" fill="#7a5c3f" stroke={O} strokeWidth="4" />
    <rect x="115" y="950" width="230" height="320" rx="6" fill="#7a5c3f" stroke={O} strokeWidth="4" />
    <circle cx="340" cy="960" r="14" fill="#d1b45a" stroke={O} strokeWidth="4" />
    <rect y="1320" width="1080" height="600" fill="#6a5a4c" />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1="0" y1={1340 + i * 75} x2="1080" y2={1340 + i * 75} stroke="#5a4b3f" strokeWidth="4" />)}
    <rect y="1300" width="1080" height="30" fill="#8c7a60" stroke={O} strokeWidth="5" />
  </>
);

/** Кровать спереди — перекрывает ноги сидящего персонажа */
export const BedFront: React.FC<{y?: number}> = ({y = 1350}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <defs>
      <pattern id="plaid" width="120" height="120" patternUnits="userSpaceOnUse">
        <rect width="120" height="120" fill="#7f4b45" /><rect width="120" height="30" y="45" fill="#6a3c37" /><rect height="120" width="30" x="45" fill="#6a3c37" opacity=".7" />
        <circle cx="20" cy="100" r="9" fill="#5b5040" opacity=".5" />
      </pattern>
    </defs>
    <path d={`M-40 ${y} Q540 ${y - 60} 1120 ${y} V1920 H-40Z`} fill="url(#plaid)" stroke={O} strokeWidth="8" />
    <path d={`M-40 ${y + 40} Q540 ${y - 10} 1120 ${y + 40}`} stroke="#4b2a27" strokeWidth="5" fill="none" />
  </svg>
);

/* ---------------- C. Ванная ---------------- */
export const Bathroom: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#9fb8b4" />
    {Array.from({length: 14}).map((_, r) => Array.from({length: 8}).map((_, c) => (
      <rect key={`${r}-${c}`} x={c * 140 + (r % 2) * 70 - 70} y={r * 140} width="136" height="136" fill={rand(r * 9 + c) > 0.85 ? '#8aa29e' : '#b3cbc7'} stroke="#7f9692" strokeWidth="4" />
    )))}
    <path d="M200 300 l30 60 l-10 50 M860 900 l-25 50" stroke="#5e706d" strokeWidth="4" fill="none" />
    <rect y="1500" width="1080" height="420" fill="#6f7f7c" />
  </>
);

export const Sink: React.FC<{y?: number}> = ({y = 1330}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x="160" y={y} width="760" height="120" rx="30" fill="#f1f1ee" stroke={O} strokeWidth="8" />
    <ellipse cx="540" cy={y + 40} rx="260" ry="40" fill="#cfd6d6" stroke={O} strokeWidth="5" />
    <rect x="500" y={y - 90} width="40" height="100" rx="10" fill="#c4c9cc" stroke={O} strokeWidth="6" />
    <rect x="500" y={y - 90} width="110" height="34" rx="14" fill="#c4c9cc" stroke={O} strokeWidth="6" />
    <rect x="330" y={y + 120} width="420" height="600" fill="#e7e5df" stroke={O} strokeWidth="8" />
    <path d="M230 1500 q40 10 60 0" stroke="#5b6a68" strokeWidth="4" />
  </svg>
);

/** Треснувшее зеркало: рамка + трещины поверх содержимого */
export const MirrorFrame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{clipPath: 'inset(240px 110px 520px 110px round 30px)'}}>
      <AbsoluteFill style={{background: '#a9bcc0'}} />
      {children}
      <AbsoluteFill style={{background: 'linear-gradient(125deg, rgba(255,255,255,.28) 0%, transparent 35%, transparent 70%, rgba(255,255,255,.12) 100%)'}} />
    </AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
      <rect x="95" y="225" width="890" height="1190" rx="40" fill="none" stroke="#8a8f93" strokeWidth="30" />
      <rect x="95" y="225" width="890" height="1190" rx="40" fill="none" stroke={O} strokeWidth="8" />
      <path d="M720 240 L640 520 L700 640 L560 900 M640 520 L520 560 L420 500 M700 640 L880 700 L970 660 M560 900 L600 1120 L540 1400 M560 900 L380 1000" stroke="#f5f8f8" strokeWidth="7" fill="none" strokeLinejoin="round" />
      <path d="M720 240 L640 520 L700 640 L560 900 M640 520 L520 560 L420 500 M700 640 L880 700 L970 660 M560 900 L600 1120 L540 1400 M560 900 L380 1000" stroke="#4b5559" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
    </svg>
  </AbsoluteFill>
);

/* ---------------- D. Гостиная ---------------- */
export const LivingRoom: React.FC<{photo?: boolean}> = ({photo = true}) => (
  <>
    <rect width="1080" height="1920" fill="#a79a7c" />
    {Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 90} y="0" width="45" height="1400" fill="#9c8f71" />)}
    <ellipse cx="820" cy="400" rx="150" ry="90" fill="#7d7052" opacity=".35" />
    {photo ? <WeddingPhoto x={380} y={380} s={1} /> : null}
    <rect y="1380" width="1080" height="540" fill="#5c4f44" />
    <rect x="-40" y="1420" width="1160" height="520" rx="60" fill="#7a5d4e" opacity=".55" />
    {/* диван */}
    <path d="M60 1080 q0 -80 80 -80 h800 q80 0 80 80 v360 h-960z" fill="#6b6f4e" stroke={O} strokeWidth="8" />
    <rect x="40" y="1180" width="1000" height="260" rx="40" fill="#7c805c" stroke={O} strokeWidth="8" />
    <path d="M420 1200 q40 60 0 120 M700 1210 q-30 40 10 90" stroke="#5a5d40" strokeWidth="6" fill="none" />
    <circle cx="300" cy="1260" r="26" fill="#5a5d40" />
    {/* журнальный стол и банки */}
    <rect x="200" y="1480" width="680" height="40" fill="#6a4a33" stroke={O} strokeWidth="7" />
    <rect x="230" y="1520" width="30" height="200" fill="#6a4a33" stroke={O} strokeWidth="6" /><rect x="820" y="1520" width="30" height="200" fill="#6a4a33" stroke={O} strokeWidth="6" />
    {[[250, 1480, 0], [320, 1480, 0], [380, 1480, 0], [600, 1480, 0], [700, 1480, 0], [120, 1760, 80], [440, 1800, -70], [880, 1780, 90], [980, 1700, 0], [60, 1650, 0], [660, 1860, 100]].map(([x, y, r], i) =>
      <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><CanSvg c={i % 3} /></g>)}
    {[[520, 1480], [790, 1700]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><Bottle /></g>)}
  </>
);
const CANC = [['#c23b3b', '#f2f2f2'], ['#2f5fa8', '#e8e8e8'], ['#d8b23a', '#3a3a3a']];
export const CanSvg: React.FC<{c?: number; s?: number}> = ({c = 0, s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x="-28" y="-110" width="56" height="110" rx="8" fill={CANC[c][0]} stroke={O} strokeWidth="5" />
    <rect x="-28" y="-80" width="56" height="34" fill={CANC[c][1]} opacity=".85" />
    <text x="0" y="-56" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="17" fill="#fff" stroke={O} strokeWidth="1.2" paintOrder="stroke">BEER</text>
    <ellipse cx="0" cy="-110" rx="28" ry="7" fill="#c9c9c9" stroke={O} strokeWidth="4" />
  </g>
);
const Bottle: React.FC = () => (
  <g>
    <path d="M-24 0 v-120 q0 -30 14 -40 v-50 h20 v50 q14 10 14 40 v120z" fill="#3f7a3b" stroke={O} strokeWidth="5" opacity=".95" />
    <rect x="-24" y="-90" width="48" height="40" fill="#e8dcb0" />
  </g>
);
export const WeddingPhoto: React.FC<{x: number; y: number; s: number; inner?: React.ReactNode}> = ({x, y, s, inner}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x="-20" y="-20" width="360" height="440" fill="#c9a24a" stroke={O} strokeWidth="8" />
    <rect x="0" y="0" width="320" height="400" fill="#f3e6d0" />
    {inner ?? (<>
      <circle cx="115" cy="150" r="48" fill="#e9be9b" stroke={O} strokeWidth="4" /><circle cx="205" cy="150" r="46" fill="#f0c8a8" stroke={O} strokeWidth="4" />
      <path d="M70 130 q45 -70 92 -10" fill="#4e3d2c" /><path d="M160 130 q45 -80 95 0 q10 60 -10 110" fill="#c4521f" />
      <path d="M150 120 q60 -40 120 30 l20 200 h-140z" fill="#fff" opacity=".7" />
      <path d="M60 400 q55 -190 110 0z" fill="#2c2f3d" /><path d="M150 400 q55 -190 120 0z" fill="#fbfbfb" stroke="#ddd" />
      <path d="M95 160 q20 18 40 0 M185 160 q20 18 40 0" stroke={O} strokeWidth="4" fill="none" />
    </>)}
  </g>
);

/* ---------------- E. Кухня ---------------- */
export const Kitchen: React.FC<{fridgeArt?: 'crossed' | 'both' | 'none'; table?: boolean}> = ({fridgeArt = 'crossed', table = true}) => (
  <>
    <rect width="1080" height="1920" fill="#c8b98f" />
    {Array.from({length: 7}).map((_, r) => Array.from({length: 10}).map((_, c) => (
      <rect key={`${r}-${c}`} x={c * 110} y={720 + r * 70} width="108" height="68" fill={(r + c) % 2 ? '#e3dcc6' : '#d7cfb6'} />
    )))}
    {/* шкафчики */}
    <rect x="0" y="180" width="560" height="360" fill="#8a6b4c" stroke={O} strokeWidth="8" />
    <line x1="280" y1="180" x2="280" y2="540" stroke={O} strokeWidth="6" />
    <circle cx="255" cy="470" r="10" fill="#d1b45a" stroke={O} strokeWidth="3" /><circle cx="305" cy="470" r="10" fill="#d1b45a" stroke={O} strokeWidth="3" />
    {/* полка с медалью */}
    <rect x="40" y="610" width="360" height="22" fill="#6b4f37" stroke={O} strokeWidth="6" />
    <MedalSmall x={110} y={520} />
    <rect x="220" y="470" width="150" height="140" fill="#f4ecd4" stroke={O} strokeWidth="5" /><rect x="235" y="485" width="120" height="110" fill="none" stroke="#c9a24a" strokeWidth="4" />
    {/* столешница */}
    <rect x="0" y="1080" width="640" height="40" fill="#b9a27d" stroke={O} strokeWidth="7" />
    <rect x="0" y="1120" width="640" height="300" fill="#8a6b4c" stroke={O} strokeWidth="8" />
    <rect x="150" y="1030" width="130" height="50" fill="#b9a27d" opacity=".9" />
    {/* холодильник */}
    <Fridge x={680} y={420} art={fridgeArt} />
    {/* мусорное ведро */}
    <rect x="560" y="1290" width="110" height="160" rx="10" fill="#7d8a8f" stroke={O} strokeWidth="6" />
    <rect y="1420" width="1080" height="500" fill="#7b6a58" />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={i * 200} y1="1420" x2={i * 200 - 200} y2="1920" stroke="#6a5a4a" strokeWidth="5" />)}
    {table ? (<>
      <rect x="-40" y="1500" width="900" height="60" fill="#a7825a" stroke={O} strokeWidth="8" />
      <rect x="40" y="1560" width="40" height="360" fill="#8a6b4c" stroke={O} strokeWidth="6" /><rect x="740" y="1560" width="40" height="360" fill="#8a6b4c" stroke={O} strokeWidth="6" />
    </>) : null}
  </>
);
export const MedalSmall: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-20 -60 l20 50 l20 -50" fill="#2f5fa8" stroke={O} strokeWidth="4" />
    <circle cx="0" cy="20" r="38" fill="#e6b93b" stroke={O} strokeWidth="5" /><circle cx="0" cy="20" r="24" fill="none" stroke="#b88c1e" strokeWidth="4" />
    <text x="0" y="31" textAnchor="middle" fontSize="30" fontWeight="800" fill="#8a6514" fontFamily="Rubik">1</text>
  </g>
);
export const Fridge: React.FC<{x: number; y: number; art: 'crossed' | 'both' | 'none'}> = ({x, y, art}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x="0" y="0" width="380" height="1020" rx="30" fill="#e6e8e4" stroke={O} strokeWidth="9" />
    <line x1="0" y1="330" x2="380" y2="330" stroke={O} strokeWidth="7" />
    <rect x="30" y="200" width="18" height="110" rx="8" fill="#a9aeb0" stroke={O} strokeWidth="4" /><rect x="30" y="360" width="18" height="160" rx="8" fill="#a9aeb0" stroke={O} strokeWidth="4" />
    {[[90, 60, '#e85d5d'], [300, 90, '#3fa0e0'], [240, 600, '#ffd23f'], [320, 900, '#66c06a']].map(([a, b, c], i) => <circle key={i} cx={a as number} cy={b as number} r="14" fill={c as string} stroke={O} strokeWidth="3" />)}
    {art !== 'none' ? <g transform="translate(110,420) rotate(-4)"><KidDrawing kind="family" w={220} /></g> : null}
    {art === 'both' ? <g transform="translate(95,405) rotate(3)"><KidDrawing kind="before" w={240} /></g> : null}
  </g>
);

/** Детские рисунки: «MY FAMILY» с перечёркнутым папой и «DADDY BEFORE» */
export const KidDrawing: React.FC<{kind: 'family' | 'before' | 'new'; w: number; crumpled?: number}> = ({kind, w, crumpled = 0}) => {
  const s = w / 300;
  const fig = (x: number, c: string, h: number, smile = true) => (
    <g key={x} transform={`translate(${x},0)`}>
      <circle cx="0" cy={260 - h} r="22" fill="#fff" stroke={c} strokeWidth="5" />
      <path d={smile ? `M-9 ${264 - h} q9 9 18 0` : `M-9 ${270 - h} q9 -7 18 0`} stroke={c} strokeWidth="4" fill="none" />
      <circle cx="-7" cy={254 - h} r="3" fill={c} /><circle cx="7" cy={254 - h} r="3" fill={c} />
      <path d={`M0 ${282 - h} V${330 - h * 0.2} M0 ${300 - h * 0.6} l-30 25 M0 ${300 - h * 0.6} l30 25 M0 ${330 - h * 0.2} l-20 45 M0 ${330 - h * 0.2} l20 45`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      <rect x="0" y="0" width="300" height="400" fill="#fffdf6" stroke="#cfc6ad" strokeWidth="4" />
      {crumpled ? <path d="M0 80 l300 40 M40 0 l60 400 M0 260 l300 -60 M220 0 l-40 400" stroke="#b9b09a" strokeWidth="3" opacity={crumpled} /> : null}
      <path d="M20 60 q40 -30 80 0" stroke="#f2b134" strokeWidth="6" fill="none" /><circle cx="260" cy="55" r="26" fill="#ffd23f" />
      {kind === 'family' ? (<>
        <text x="150" y="380" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#e0457b">MY FAMILY</text>
        <g transform="translate(0,-45)">
        {fig(70, '#e0457b', 30)}{fig(150, '#3f9e5b', 0)}{fig(230, '#2f5fa8', 40)}
        <path d="M195 170 L265 330 M265 170 L195 330" stroke="#111" strokeWidth="12" strokeLinecap="round" />
        <path d="M190 200 q40 -30 80 20 q-40 40 -80 70 q50 -10 80 30" stroke="#111" strokeWidth="7" fill="none" />
        </g>
      </>) : (<>
        <text x="150" y="120" textAnchor="middle" fontFamily="PatrickHand" fontSize="42" fill="#2f5fa8">DADDY BEFORE</text>
        {fig(70, '#e0457b', 30)}{fig(150, '#3f9e5b', 0)}{fig(230, '#2f5fa8', 50)}
        <path d="M100 255 h20 M180 255 h20" stroke="#555" strokeWidth="5" />
        <path d="M215 222 q15 18 30 0" stroke="#2f5fa8" strokeWidth="6" fill="none" />
        <text x="290" y="392" textAnchor="end" fontFamily="PatrickHand" fontSize="22" fill="#777">by LILY, age 7</text>
        <path d="M40 330 q5 -12 10 0 q5 -12 10 0 l-10 14z" fill="#e0457b" />
      </>)}
    </g>
  );
};

/* ---------------- F. Улица, снег ---------------- */
export const Street: React.FC<{side?: 'ours' | 'neighbor'}> = ({side = 'ours'}) => (
  <>
    <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fa3bd" /><stop offset="1" stopColor="#d5dee8" /></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#wsky)" />
    {side === 'ours' ? (<>
      <path d="M-40 520 L400 240 L840 520 Z" fill="#5e4a44" stroke={O} strokeWidth="9" />
      <path d="M-40 520 L400 240 L840 520 l-30 10 L400 270 L-10 530z" fill="#f3f6f9" />
      <rect x="0" y="520" width="800" height="900" fill="#a3b0a0" stroke={O} strokeWidth="9" />
      {Array.from({length: 14}).map((_, i) => <line key={i} x1="0" y1={560 + i * 60} x2="800" y2={560 + i * 60} stroke="#8e9b8b" strokeWidth="5" />)}
      <rect x="420" y="760" width="230" height="460" fill="#7a3f36" stroke={O} strokeWidth="8" />
      <circle cx="620" cy="1000" r="12" fill="#d1b45a" stroke={O} strokeWidth="3" />
      <rect x="90" y="700" width="240" height="220" fill="#ffe7a8" stroke={O} strokeWidth="8" /><line x1="210" y1="700" x2="210" y2="920" stroke={O} strokeWidth="6" />
      <rect x="320" y="1220" width="430" height="60" fill="#8b7a6a" stroke={O} strokeWidth="7" />
      <rect x="290" y="1280" width="490" height="60" fill="#7b6a5a" stroke={O} strokeWidth="7" />
      <rect x="260" y="1340" width="550" height="70" fill="#6b5a4a" stroke={O} strokeWidth="7" />
      <path d="M320 1222 q215 -20 430 0 M290 1282 q245 -20 490 0 M260 1342 q275 -20 550 0" stroke="#f3f6f9" strokeWidth="14" fill="none" />
      <rect x="820" y="620" width="18" height="800" fill="#6a6a6a" />
    </>) : (<>
      <rect x="100" y="380" width="900" height="1040" fill="#c9b49a" stroke={O} strokeWidth="9" />
      <path d="M60 390 L550 150 L1040 390z" fill="#6b5a66" stroke={O} strokeWidth="9" />
      <rect x="260" y="560" width="560" height="520" fill="#2e3a4a" stroke={O} strokeWidth="10" />
      <path d="M250 550 h580 v40 h-580z" fill="#f3f6f9" />
      <rect x="230" y="1080" width="620" height="40" fill="#e9e2d2" stroke={O} strokeWidth="7" />
      <path d="M270 570 q120 80 0 500 M810 570 q-120 80 0 500" fill="#d77b8c" stroke={O} strokeWidth="6" />
    </>)}
    <path d="M0 1400 q270 -40 540 0 q270 40 540 0 v520 h-1080z" fill="#eef3f8" />
    <path d="M0 1560 h1080" stroke="#c7d2dc" strokeWidth="6" />
  </>
);

/** Падающий снег поверх кадра */
export const Snow: React.FC<{n?: number; speed?: number}> = ({n = 70, speed = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({length: n}).map((_, i) => {
          const r = 3 + rand(i) * 7; const sp = (1.5 + rand(i + 50) * 2.5) * speed;
          const y = ((rand(i + 9) * 1920 + f * sp * 3) % 2000) - 40; const x = (rand(i + 3) * 1080 + Math.sin((f + i * 20) / 30) * 20);
          return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.55 + rand(i + 1) * 0.4} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- G. Супермаркет FreshWay ---------------- */
export const Store: React.FC<{part: 'machines' | 'checkout'}> = ({part}) => (
  <>
    <rect width="1080" height="1920" fill="#e9efe6" />
    {Array.from({length: 5}).map((_, i) => <rect key={i} x={i * 240 - 40} y="120" width="160" height="40" rx="8" fill="#fffde8" opacity=".9" />)}
    <rect x="0" y="260" width="1080" height="110" fill="#2f8f4e" stroke={O} strokeWidth="8" />
    <text x="540" y="345" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="76" fill="#fff">FreshWay</text>
    {part === 'checkout' ? (<>
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="0" y={480 + r * 260} width="1080" height="24" fill="#b8bcb5" stroke={O} strokeWidth="5" />
          {Array.from({length: 12}).map((_, i) => <rect key={i} x={20 + i * 88} y={400 + r * 260} width="70" height="80" rx="8" fill={['#e85d5d', '#ffd23f', '#3fa0e0', '#66c06a', '#f29b49'][(i + r) % 5]} stroke={O} strokeWidth="4" />)}
        </g>
      ))}
      <rect y="1240" width="1080" height="680" fill="#c9cfc7" />
    </>) : (<>
      <rect y="1300" width="1080" height="620" fill="#c9cfc7" />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1="0" y1={1320 + i * 80} x2="1080" y2={1320 + i * 80} stroke="#b6bdb4" strokeWidth="5" />)}
    </>)}
  </>
);

export const CanMachine: React.FC<{x: number; y: number; s?: number; lit?: boolean}> = ({x, y, s = 1, lit}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x="0" y="0" width="380" height="900" rx="20" fill="#2f8f4e" stroke={O} strokeWidth="9" />
    <rect x="40" y="60" width="300" height="170" rx="12" fill={lit ? '#bff2c9' : '#1d3b2a'} stroke={O} strokeWidth="6" />
    <text x="190" y="135" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill={lit ? '#1d6b37' : '#7ad39a'}>CANS</text>
    <text x="190" y="195" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill={lit ? '#1d6b37' : '#7ad39a'}>10¢</text>
    <circle cx="190" cy="400" r="90" fill="#111" stroke="#c9c9c9" strokeWidth="16" />
    <rect x="110" y="600" width="160" height="40" rx="6" fill="#111" stroke="#999" strokeWidth="5" />
    <rect x="40" y="720" width="300" height="140" rx="10" fill="#26754a" stroke={O} strokeWidth="5" />
  </g>
);
