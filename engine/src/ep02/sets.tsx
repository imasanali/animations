import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from '../lib/anim';
import {CanSvg} from '../ep01/sets';

const O = '#262421';
export const S: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>
);

/** Ночь: синий тон поверх любого фона */
export const Night: React.FC<{a?: number}> = ({a = 0.55}) => (
  <AbsoluteFill style={{background: `rgba(16,24,60,${a})`, mixBlendMode: 'multiply', pointerEvents: 'none'}} />
);
/** Тёплый рассвет */
export const Dawn: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,170,110,.28), rgba(255,220,170,.1))', mixBlendMode: 'soft-light', pointerEvents: 'none'}} />
);

/* ---------------------------------- СКЛАД ---------------------------------- */
const Box: React.FC<{x: number; y: number; w?: number; h?: number; dent?: boolean}> = ({x, y, w = 150, h = 110, dent}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x="0" y="0" width={w} height={h} fill="#c89c64" stroke={O} strokeWidth="6" />
    <rect x={w / 2 - 14} y="0" width="28" height={h} fill="#d9b27a" opacity=".8" />
    <text x={w / 2} y={h / 2 + 14} textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize={h * 0.3} fill="#5a3d1c">TV 55"</text>
    {dent ? <path d={`M${w * 0.15} 0 q20 30 50 6`} stroke={O} strokeWidth="5" fill="none" /> : null}
  </g>
);
export const Pallet: React.FC<{x: number; y: number; s?: number; rows?: number; cols?: number}> = ({x, y, s = 1, rows = 3, cols = 2}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: rows}).map((_, r) => Array.from({length: cols}).map((_, c) => <Box key={`${r}${c}`} x={c * 150} y={-110 * (r + 1) - 30} />))}
    <rect x="-10" y="-30" width={cols * 150 + 20} height="30" fill="#a9824f" stroke={O} strokeWidth="6" />
    {[0, 1, 2].map((i) => <rect key={i} x={-10 + i * (cols * 150) / 2} y="-8" width="24" height="10" fill="#3a2a1a" />)}
  </g>
);
export const CarryBox: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x},${y}) scale(${s})`}><Box x={-75} y={-55} /></g>;

export const Warehouse: React.FC<{dock9?: boolean; truck?: boolean}> = ({dock9 = true, truck = true}) => {
  const f = useCurrentFrame();
  return (
    <>
      <rect width="1080" height="1920" fill="#2b3340" />
      {/* стена из профлиста */}
      <rect y="200" width="1080" height="1000" fill="#56657a" />
      {Array.from({length: 28}).map((_, i) => <rect key={i} x={i * 40} y="200" width="18" height="1000" fill="#4b596c" />)}
      {/* балки и лампы */}
      <rect y="150" width="1080" height="60" fill="#3a4250" stroke={O} strokeWidth="6" />
      {[200, 540, 880].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 60} 210 h120 l-20 40 h-80z`} fill="#2a2f38" stroke={O} strokeWidth="5" />
          <path d={`M${x - 40} 250 L${x - 260} 1500 L${x + 260} 1500 L${x + 40} 250 Z`} fill="#ffe08a" opacity={0.1 + 0.02 * Math.sin(f / 9 + i)} />
          <ellipse cx={x} cy="252" rx="40" ry="8" fill="#fff6c8" />
        </g>
      ))}
      {/* вывеска */}
      <rect x="250" y="270" width="580" height="110" rx="10" fill="#1d3a6b" stroke={O} strokeWidth="7" />
      <text x="540" y="345" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="54" fill="#fff" letterSpacing="3">NORTHSTAR ★</text>
      <text x="540" y="372" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="22" fill="#9fc3ff" letterSpacing="6">LOGISTICS</text>
      {/* доки */}
      {[[60, '7'], [600, '9']].map(([x, n]) => (
        <g key={n as string}>
          <rect x={x as number} y="520" width="420" height="680" fill="#1a1d22" stroke={O} strokeWidth="9" />
          <rect x={x as number} y="520" width="420" height="120" fill="#7d8794" stroke={O} strokeWidth="7" />
          {[0, 1, 2].map((k) => <line key={k} x1={x as number} y1={545 + k * 35} x2={(x as number) + 420} y2={545 + k * 35} stroke="#5c6573" strokeWidth="6" />)}
          <rect x={(x as number) + 160} y="440" width="100" height="70" rx="8" fill="#ffd23f" stroke={O} strokeWidth="6" />
          <text x={(x as number) + 210} y="495" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="50" fill="#111">{n}</text>
          {Array.from({length: 8}).map((_, k) => <rect key={k} x={(x as number) + k * 52} y="1188" width="26" height="16" fill={k % 2 ? '#111' : '#ffd23f'} />)}
        </g>
      ))}
      {truck ? <g>{/* задний проём фуры в доке 7 */}
        <rect x="90" y="660" width="360" height="520" fill="#d9dde2" stroke={O} strokeWidth="7" />
        <rect x="110" y="680" width="320" height="480" fill="#3c4048" />
        <text x="270" y="760" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#d9dde2">TRUCK 7</text>
        {[0, 1].map((r) => [0, 1].map((c) => <Box key={`${r}${c}`} x={125 + c * 150} y={1040 - r * 112} />))}
      </g> : null}
      {dock9 ? null : <rect x="620" y="660" width="380" height="520" fill="#0e1014" />}
      {/* пол */}
      <rect y="1200" width="1080" height="720" fill="#8a8f94" />
      <path d="M0 1200 H1080" stroke={O} strokeWidth="8" />
      <path d="M0 1520 H1080 M0 1760 H1080" stroke="#ffd23f" strokeWidth="16" strokeDasharray="70 40" />
      {Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={rand(i) * 1080} cy={1280 + rand(i + 3) * 600} rx={40 + rand(i + 7) * 60} ry="10" fill="#6f7479" opacity=".5" />)}
    </>
  );
};

/** Белый фургон без надписей (вид сзади, двери открыты) */
export const Van: React.FC<{x: number; y: number; s?: number; open?: boolean; lights?: number}> = ({x, y, s = 1, open = true, lights = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x="-200" y="-420" width="400" height="400" rx="30" fill="#eef0f2" stroke={O} strokeWidth="9" />
    <rect x="-200" y="-120" width="400" height="80" fill="#d5d9de" stroke={O} strokeWidth="7" />
    {open ? (<>
      <rect x="-180" y="-400" width="360" height="300" fill="#1c1e22" />
      <path d="M-200 -410 L-300 -380 L-300 -60 L-200 -40Z" fill="#e2e5e8" stroke={O} strokeWidth="7" />
      <path d="M200 -410 L300 -380 L300 -60 L200 -40Z" fill="#e2e5e8" stroke={O} strokeWidth="7" />
    </>) : <line x1="0" y1="-410" x2="0" y2="-120" stroke={O} strokeWidth="6" />}
    <rect x="-190" y="-100" width="50" height="34" rx="6" fill={lights ? '#ff3b30' : '#a33'} stroke={O} strokeWidth="5" />
    <rect x="140" y="-100" width="50" height="34" rx="6" fill={lights ? '#ff3b30' : '#a33'} stroke={O} strokeWidth="5" />
    <rect x="-70" y="-96" width="140" height="44" rx="6" fill="#fff" stroke={O} strokeWidth="5" />
    <text x="0" y="-63" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#1d3a6b">MI 7KX-219</text>
    {[-130, 130].map((wx) => <ellipse key={wx} cx={wx} cy="-20" rx="56" ry="30" fill="#1b1b1e" stroke={O} strokeWidth="6" />)}
  </g>
);

/** Погрузчик (вид сбоку) */
export const Forklift: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <rect x="-140" y="-200" width="220" height="150" rx="16" fill="#f0b323" stroke={O} strokeWidth="8" />
    <path d="M-120 -200 V-360 H40 V-200" fill="none" stroke={O} strokeWidth="12" />
    <rect x="80" y="-380" width="24" height="330" fill="#555" stroke={O} strokeWidth="6" />
    <rect x="100" y="-70" width="120" height="16" fill="#666" stroke={O} strokeWidth="5" />
    {[-90, 40].map((wx) => <circle key={wx} cx={wx} cy="-40" r="44" fill="#1b1b1e" stroke={O} strokeWidth="7" />)}
    <circle cx="-40" cy="-372" r="14" fill="#ff8a2a" stroke={O} strokeWidth="5" />
  </g>
);

/* ------------------------------ КАМОРКА КАРЛА ------------------------------ */
export const CarlOffice: React.FC<{feed?: React.ReactNode}> = ({feed}) => (
  <>
    <rect width="1080" height="1920" fill="#5b5a4f" />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x="0" y={i * 200} width="1080" height="100" fill="#635f53" opacity=".5" />)}
    {/* окно на рампу */}
    <rect x="80" y="260" width="520" height="440" fill="#2b3340" stroke={O} strokeWidth="10" />
    <path d="M100 680 L260 420 L420 680 Z" fill="#ffe08a" opacity=".15" />
    <rect x="80" y="470" width="520" height="12" fill={O} />
    {/* календарь и доска */}
    <rect x="700" y="260" width="260" height="320" fill="#fbfaf5" stroke={O} strokeWidth="7" />
    <rect x="700" y="260" width="260" height="70" fill="#c23b3b" stroke={O} strokeWidth="7" />
    <text x="830" y="310" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#fff">DECEMBER</text>
    {Array.from({length: 20}).map((_, i) => <rect key={i} x={716 + (i % 5) * 48} y={350 + Math.floor(i / 5) * 54} width="36" height="40" fill="none" stroke="#bbb" strokeWidth="3" />)}
    {/* стол и монитор */}
    <rect x="0" y="1180" width="1080" height="60" fill="#7a5c3e" stroke={O} strokeWidth="9" />
    <rect x="0" y="1240" width="1080" height="680" fill="#5e4630" />
    <rect x="560" y="760" width="440" height="330" rx="14" fill="#1c1e22" stroke={O} strokeWidth="9" />
    <rect x="580" y="780" width="400" height="290" fill="#2a3a2a" />
    {feed ? <svg x="580" y="780" width="400" height="290" viewBox="0 0 400 290">{feed}</svg> : null}
    <rect x="750" y="1090" width="60" height="60" fill="#333" stroke={O} strokeWidth="6" /><rect x="680" y="1145" width="200" height="30" rx="6" fill="#333" stroke={O} strokeWidth="6" />
    <g transform="translate(250,1150) rotate(-6)"><rect x="-130" y="-40" width="260" height="70" fill="#fbfaf5" stroke={O} strokeWidth="6" /><text x="0" y="8" textAnchor="middle" fontFamily="PatrickHand" fontSize="36" fill="#333">LOG — DEC</text></g>
    {/* кофе */}
    <g transform="translate(470,1150)"><rect x="-34" y="-70" width="68" height="74" rx="8" fill="#e9e2d2" stroke={O} strokeWidth="6" /><path d="M34 -50 q30 0 30 24 q0 22 -30 22" fill="none" stroke={O} strokeWidth="6" /></g>
  </>
);

/** Кадр с камеры наблюдения: Рэй с телефоном */
export const CCTVFeed: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width="400" height="290" fill="#3a4a3e" />
      <rect x="20" y="60" width="160" height="200" fill="#2b352e" stroke="#9fb39f" strokeWidth="3" />
      <text x="100" y="100" textAnchor="middle" fontFamily="Rubik" fontSize="18" fill="#9fb39f">OFFICE</text>
      {/* силуэт Рэя с телефоном */}
      <g transform="translate(270,150)" fill="#c9d6c9" stroke="#1d241e" strokeWidth="3">
        <circle cx="0" cy="-60" r="22" /><path d="M-30 -36 h60 l10 120 h-80z" /><rect x="-58" y="-58" width="20" height="30" rx="3" fill="#fff" />
        <path d="M-30 -20 L-50 -40" />
      </g>
      <g opacity=".25">{Array.from({length: 30}).map((_, i) => <rect key={i} x="0" y={i * 10 + (f % 10)} width="400" height="3" fill="#fff" />)}</g>
      <circle cx="26" cy="24" r="9" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
      <text x="44" y="32" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#fff">REC · CAM 9</text>
      <text x="390" y="278" textAnchor="end" fontFamily="Rubik" fontSize="18" fill="#fff">12/16 02:4{Math.floor(f / 30) % 10}</text>
    </g>
  );
};

/* -------------------------------- РАЗДЕВАЛКА ------------------------------- */
export const Lockers: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#3d4652" />
    {Array.from({length: 5}).map((_, i) => (
      <g key={i} transform={`translate(${20 + i * 212},300)`}>
        <rect width="200" height="1100" fill="#6d7f93" stroke={O} strokeWidth="8" />
        {[0, 1, 2].map((k) => <rect key={k} x="50" y={60 + k * 22} width="100" height="10" rx="5" fill="#4d5c6d" />)}
        <rect x="160" y="520" width="16" height="80" rx="6" fill="#c9ced6" stroke={O} strokeWidth="4" />
        <rect x="60" y="180" width="80" height="34" fill="#fbfaf5" stroke={O} strokeWidth="4" />
      </g>
    ))}
    <rect y="1400" width="1080" height="520" fill="#6a6e73" />
    <rect x="80" y="1480" width="920" height="50" fill="#9a7b55" stroke={O} strokeWidth="7" />
    <rect x="140" y="1530" width="30" height="200" fill="#444" /><rect x="910" y="1530" width="30" height="200" fill="#444" />
  </>
);

/** Крупно: открытый шкафчик, виски с бантиком и записка */
export const LockerOpen: React.FC<{open: number}> = ({open}) => (
  <AbsoluteFill>
    <S>
      <rect width="1080" height="1920" fill="#3d4652" />
      <rect x="140" y="160" width="800" height="1640" fill="#1f252c" stroke={O} strokeWidth="10" />
      <rect x="180" y="460" width="720" height="16" fill="#555" />
      <path d="M200 200 q60 140 0 260" fill="none" stroke="#888" strokeWidth="6" />
      <path d="M220 200 h120 v220 h-120z" fill="#c9c46b" stroke={O} strokeWidth="5" opacity=".8" />
      {/* бутылка */}
      <g transform="translate(540,1420)">
        <ellipse cx="0" cy="10" rx="170" ry="26" fill="#000" opacity=".3" />
        <path d="M-120 0 V-420 Q-120 -520 -40 -560 V-720 H40 V-560 Q120 -520 120 -420 V0 Z" fill="#a8641c" stroke={O} strokeWidth="10" />
        <path d="M-90 -40 V-400 Q-90 -470 -40 -510" fill="none" stroke="#f0b05a" strokeWidth="14" opacity=".6" />
        <rect x="-50" y="-760" width="100" height="60" rx="10" fill="#2b2b2e" stroke={O} strokeWidth="8" />
        <rect x="-110" y="-360" width="220" height="220" rx="10" fill="#f3e6c4" stroke={O} strokeWidth="7" />
        <text x="0" y="-290" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#7a3a12">OLD</text>
        <text x="0" y="-235" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#3a1d08">WHISKEY</text>
        <text x="0" y="-180" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="24" fill="#7a3a12">40% ALC</text>
        {/* бантик */}
        <path d="M0 -560 q-90 -70 -90 -10 q0 50 90 10 q90 40 90 -10 q0 -60 -90 10z" fill="#e23b3b" stroke={O} strokeWidth="7" />
        <path d="M-10 -560 l-50 120 M10 -560 l50 120" stroke="#e23b3b" strokeWidth="16" /><circle cx="0" cy="-560" r="18" fill="#c42a2a" stroke={O} strokeWidth="6" />
      </g>
      {/* записка */}
      <g transform="translate(760,1180) rotate(8)">
        <rect x="-150" y="-110" width="300" height="220" fill="#fff59d" stroke={O} strokeWidth="7" />
        <text x="0" y="-30" textAnchor="middle" fontFamily="PatrickHand" fontSize="50" fill="#333">Rough week?</text>
        <text x="0" y="30" textAnchor="middle" fontFamily="PatrickHand" fontSize="50" fill="#333">On me.</text>
        <text x="60" y="88" textAnchor="middle" fontFamily="PatrickHand" fontSize="44" fill="#333">– C.</text>
      </g>
    </S>
    {/* дверца шкафчика */}
    <AbsoluteFill style={{transform: `perspective(1600px) rotateY(${open * 100}deg)`, transformOrigin: '140px 50%', backfaceVisibility: 'hidden'}}>
      <S>
        <rect x="140" y="160" width="800" height="1640" fill="#6d7f93" stroke={O} strokeWidth="10" />
        {[0, 1, 2, 3].map((k) => <rect key={k} x="340" y={260 + k * 50} width="400" height="22" rx="11" fill="#4d5c6d" />)}
        <rect x="840" y="860" width="40" height="200" rx="14" fill="#c9ced6" stroke={O} strokeWidth="7" />
        <rect x="400" y="560" width="280" height="90" fill="#fbfaf5" stroke={O} strokeWidth="6" />
        <text x="540" y="622" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#333">R. KOWALSKI</text>
      </S>
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ------------------------------ ОФИС ГРАНТА -------------------------------- */
export const GrantOffice: React.FC = () => (
  <>
    <defs><linearGradient id="gsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd3ec" /><stop offset=".55" stopColor="#e9f4f7" /><stop offset=".56" stopColor="#3f8fb5" /><stop offset="1" stopColor="#2a6f93" /></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#gsea)" />
    {Array.from({length: 4}).map((_, i) => <rect key={i} x={i * 270} y="0" width="16" height="1500" fill="#c9d3da" />)}
    <rect x="80" y="380" width="520" height="340" rx="14" fill="#111a24" stroke={O} strokeWidth="9" />
    <path d="M110 680 L200 600 L280 630 L380 520 L460 560 L570 430" fill="none" stroke="#4ade80" strokeWidth="10" />
    <text x="110" y="440" fontFamily="Rubik" fontWeight="800" fontSize="36" fill="#9fc3ff">INVENTORY · 99.98%</text>
    <rect y="1500" width="1080" height="420" fill="#e8e3da" />
    <rect x="0" y="1440" width="1080" height="70" fill="#f7f7f5" stroke={O} strokeWidth="8" />
  </>
);
export const Sepia: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'rgba(170,120,60,.35)', mixBlendMode: 'color'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(40,25,10,.75) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.18}}>
        {Array.from({length: 160}).map((_, i) => <circle key={i} cx={rand(i + f * 7) * 1080} cy={rand(i * 3 + f) * 1920} r={1 + rand(i + f) * 2} fill="#fff" />)}
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------- ПИКАП ------------------------------------ */
/** Ржавый пикап спереди, фары */
export const PickupFront: React.FC<{glare?: number}> = ({glare = 1}) => (
  <g>
    <path d="M180 760 Q200 600 300 580 H780 Q880 600 900 760 Z" fill="#7a2f22" stroke={O} strokeWidth="9" />
    <path d="M240 750 Q260 640 320 630 H760 Q820 640 840 750 Z" fill="#2b3644" stroke={O} strokeWidth="7" />
    <rect x="120" y="760" width="840" height="300" rx="40" fill="#9a3b2a" stroke={O} strokeWidth="9" />
    <path d="M160 860 q60 20 120 -10 M760 900 q60 -30 120 0" stroke="#6b4a2a" strokeWidth="14" fill="none" opacity=".7" />
    <rect x="360" y="840" width="360" height="140" rx="16" fill="#3a3a3e" stroke={O} strokeWidth="7" />
    {[0, 1, 2, 3].map((k) => <line key={k} x1="370" y1={866 + k * 28} x2="710" y2={866 + k * 28} stroke="#222" strokeWidth="8" />)}
    {[230, 850].map((x) => <g key={x}><circle cx={x} cy="880" r="62" fill="#fff6c8" stroke={O} strokeWidth="8" /><circle cx={x} cy="880" r="34" fill="#fff" /></g>)}
    <rect x="100" y="1040" width="880" height="70" rx="20" fill="#8c8f94" stroke={O} strokeWidth="8" />
    <rect x="460" y="1050" width="160" height="50" rx="6" fill="#fff" stroke={O} strokeWidth="5" />
    <text x="540" y="1086" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#1d3a6b">MITCH 1</text>
    {[200, 880].map((x) => <rect key={x} x={x - 60} y="1100" width="120" height="110" rx="20" fill="#1b1b1e" stroke={O} strokeWidth="7" />)}
    {[230, 850].map((x) => <path key={x} d={`M${x} 880 L${x - 420} 1920 L${x + 420} 1920 Z`} fill="#fff6c8" opacity={0.16 * glare} />)}
  </g>
);
/** Кабина пикапа сбоку: дверь с опущенным стеклом. Персонаж рисуется ДО этого слоя. */
export const PickupDoor: React.FC = () => (
  <S>
    <path fillRule="evenodd" d="M-20 520 H1100 V1920 H-20 Z M120 640 H900 Q960 640 960 700 V1180 H120 Z" fill="#9a3b2a" stroke={O} strokeWidth="10" />
    <path d="M120 1180 H960" stroke={O} strokeWidth="14" />
    <path d="M100 1280 q400 -30 880 0" stroke="#6b4a2a" strokeWidth="20" fill="none" opacity=".6" />
    <rect x="740" y="1300" width="140" height="40" rx="18" fill="#8c8f94" stroke={O} strokeWidth="7" />
    <rect x="-20" y="500" width="1120" height="40" fill="#7a2f22" stroke={O} strokeWidth="8" />
  </S>
);

/* -------------------------------- ВСТАВКИ ---------------------------------- */
/** Жилет на крючке с бейджем (крупно) */
export const VestHook: React.FC = () => (
  <S>
    <rect width="1080" height="1920" fill="#b9a88a" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 90} y="0" width="45" height="1920" fill="#b0a082" />)}
    <rect x="420" y="240" width="240" height="60" rx="14" fill="#6b4f37" stroke={O} strokeWidth="7" />
    <path d="M540 300 v60 q0 30 -30 30" fill="none" stroke="#c9ced6" strokeWidth="16" strokeLinecap="round" />
    <path d="M330 420 Q540 360 750 420 L820 1500 Q540 1560 260 1500 Z" fill="#d4ff3a" stroke={O} strokeWidth="10" />
    <path d="M470 400 L540 600 L610 400" fill="#b9a88a" stroke={O} strokeWidth="9" />
    {[900, 1200].map((y) => <path key={y} d={`M300 ${y} Q540 ${y + 30} 780 ${y} v70 Q540 ${y + 100} 300 ${y + 70} Z`} fill="#dfe4ea" stroke={O} strokeWidth="7" />)}
    <g transform="translate(610,700) rotate(4)">
      <rect x="-190" y="-110" width="380" height="250" rx="16" fill="#fff" stroke={O} strokeWidth="8" />
      <rect x="-190" y="-110" width="380" height="64" rx="16" fill="#1d3a6b" />
      <text x="0" y="-66" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">NORTHSTAR ★</text>
      <rect x="-170" y="-34" width="110" height="130" fill="#cfd8dc" stroke={O} strokeWidth="4" />
      <circle cx="-115" cy="10" r="30" fill="#8a7a6a" /><path d="M-160 92 q45 -60 90 0" fill="#8a7a6a" />
      <text x="70" y="0" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#111">R. KOWALSKI</text>
      <text x="70" y="56" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="28" fill="#c23b3b">NIGHT SHIFT</text>
      <text x="70" y="96" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="28" fill="#333">10PM – 6AM</text>
    </g>
  </S>
);

/** Жилет поверх персонажа (координаты рига 360×520) */
export const RigOverlay: React.FC<{x: number; y: number; h: number; flip?: boolean; children: React.ReactNode}> = ({x, y, h, flip, children}) => {
  const w = (h * 360) / 520;
  return (
    <svg viewBox="0 0 360 520" width={w} height={h} style={{position: 'absolute', left: x - w / 2, top: y - (h * 490) / 520, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>{children}</svg>
  );
};
export const VestOn: React.FC = () => (
  <g stroke={O} strokeWidth="2.4" strokeLinejoin="round">
    <path d="M136 168 C128 172 126 182 127 196 L132 300 Q140 312 166 312 L170 220 Q170 190 162 170 Z" fill="#d4ff3a" />
    <path d="M224 168 C232 172 234 182 233 196 L228 300 Q220 312 194 312 L190 220 Q190 190 198 170 Z" fill="#d4ff3a" />
    <path d="M131 240 L168 242 L168 252 L132 250 Z M130 280 L167 281 L167 291 L131 290 Z M229 240 L192 242 L192 252 L228 250 Z M230 280 L193 281 L193 291 L229 290 Z" fill="#dfe4ea" strokeWidth="1.6" />
    <rect x="196" y="196" width="26" height="16" rx="2" fill="#fff" strokeWidth="1.5" />
    <rect x="196" y="196" width="26" height="5" fill="#1d3a6b" strokeWidth="0" />
  </g>
);

/** Накладная TRUCK 7 на планшете */
export const Manifest: React.FC = () => (
  <S>
    <rect width="1080" height="1920" fill="#2b3340" />
    <g transform="translate(540,960) rotate(-3)">
      <rect x="-400" y="-640" width="800" height="1220" rx="30" fill="#a7825a" stroke={O} strokeWidth="10" />
      <rect x="-350" y="-560" width="700" height="1080" fill="#fbfaf5" stroke={O} strokeWidth="6" />
      <rect x="-120" y="-680" width="240" height="90" rx="14" fill="#b9c0c8" stroke={O} strokeWidth="8" />
      <text x="0" y="-460" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="54" fill="#1d3a6b">BILL OF LADING</text>
      <text x="-300" y="-350" fontFamily="Rubik" fontWeight="700" fontSize="44" fill="#333">TRUCK:</text><text x="300" y="-350" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="60" fill="#111">7</text>
      <text x="-300" y="-240" fontFamily="Rubik" fontWeight="700" fontSize="44" fill="#333">ITEM:</text><text x="300" y="-240" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="54" fill="#111">TV 55"</text>
      <text x="-300" y="-130" fontFamily="Rubik" fontWeight="700" fontSize="44" fill="#333">CASES:</text>
      <rect x="120" y="-200" width="190" height="100" rx="10" fill="#fff59d" stroke="#c23b3b" strokeWidth="6" /><text x="215" y="-122" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="80" fill="#c23b3b">40</text>
      {[0, 1, 2, 3].map((k) => <line key={k} x1="-300" y1={-20 + k * 80} x2="300" y2={-20 + k * 80} stroke="#ccc" strokeWidth="4" />)}
      <text x="-300" y="380" fontFamily="Rubik" fontWeight="700" fontSize="36" fill="#333">SIGNED:</text>
      <path d="M-120 390 h400" stroke="#888" strokeWidth="4" />
    </g>
  </S>
);

/** Журнал: «8 cases — DAMAGED — R. Kowalski» */
export const Logbook: React.FC<{write?: number}> = ({write = 1}) => (
  <S>
    <rect width="1080" height="1920" fill="#5e4630" />
    <g transform="translate(540,980) rotate(2)">
      <rect x="-460" y="-560" width="920" height="1120" rx="20" fill="#fbfaf5" stroke={O} strokeWidth="10" />
      <line x1="0" y1="-560" x2="0" y2="560" stroke="#c9c2b0" strokeWidth="8" />
      {Array.from({length: 13}).map((_, k) => <line key={k} x1="-430" y1={-460 + k * 80} x2="430" y2={-460 + k * 80} stroke="#bcd" strokeWidth="3" />)}
      <text x="-420" y="-480" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#1d3a6b">LOSS / DAMAGE LOG</text>
      {[['12/02', '3 cs — DAMAGED — R.K.'], ['12/09', '6 cs — DAMAGED — R.K.']].map(([d, t], k) => (
        <g key={k}><text x="-420" y={-390 + k * 80} fontFamily="PatrickHand" fontSize="50" fill="#555">{d}</text><text x="-250" y={-390 + k * 80} fontFamily="PatrickHand" fontSize="50" fill="#555">{t}</text></g>
      ))}
      <clipPath id="logw"><rect x="-430" y="-320" width={860 * write} height="200" /></clipPath>
      <g clipPath="url(#logw)">
        <text x="-420" y="-230" fontFamily="PatrickHand" fontSize="58" fill="#c23b3b">12/16</text>
        <text x="-250" y="-230" fontFamily="PatrickHand" fontSize="60" fill="#c23b3b">8 cases — DAMAGED</text>
        <text x="-250" y="-150" fontFamily="PatrickHand" fontSize="60" fill="#c23b3b">— R. Kowalski</text>
      </g>
    </g>
  </S>
);

/** Видоискатель телефона с треснувшим стеклом */
export const PhoneCam: React.FC<{children: React.ReactNode; flash?: number}> = ({children, flash = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{clipPath: 'inset(240px 140px 300px 140px round 50px)'}}>{children}</AbsoluteFill>
    <S>
      <path fillRule="evenodd" d="M80 160 H1000 Q1040 160 1040 220 V1700 Q1040 1760 980 1760 H100 Q40 1760 40 1700 V220 Q40 160 80 160 Z M140 240 H940 V1620 H140 Z" fill="#141414" stroke={O} strokeWidth="10" />
      <path d="M700 250 L620 520 L760 700 L690 980 M620 520 L420 600" stroke="#fff" strokeWidth="4" opacity=".7" fill="none" />
      <rect x="200" y="300" width="680" height="1260" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="60 1160" opacity=".8" />
      <circle cx="540" cy="1690" r="52" fill="#fff" stroke="#888" strokeWidth="8" />
      <text x="540" y="290" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#ffd23f">PHOTO</text>
    </S>
    <AbsoluteFill style={{background: '#fff', opacity: flash}} />
  </AbsoluteFill>
);

/** Контейнер DAMAGED — DISPOSE с мятыми продуктами */
export const DamagedBin: React.FC = () => (
  <S>
    <rect width="1080" height="1920" fill="#2b3340" />
    <rect y="1250" width="1080" height="670" fill="#8a8f94" />
    <path d="M140 760 L940 760 L890 1500 L190 1500 Z" fill="#3f6fa8" stroke={O} strokeWidth="10" />
    <rect x="300" y="1120" width="480" height="120" rx="10" fill="#ffd23f" stroke={O} strokeWidth="7" />
    <text x="540" y="1170" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#111">DAMAGED —</text>
    <text x="540" y="1222" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#111">DISPOSE</text>
    {/* продукты горкой */}
    {[[260, 760, '#c23b3b', 'SOUP', -12], [380, 740, '#e7a72a', 'SOUP', 8], [520, 760, '#3f8f4a', 'BEANS', -4], [800, 760, '#c23b3b', 'SOUP', 14]].map(([x, y, c, t, r], i) => (
      <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
        <rect x="-50" y="-130" width="100" height="130" rx="10" fill={c as string} stroke={O} strokeWidth="6" />
        <rect x="-50" y="-95" width="100" height="56" fill="#fbfaf5" stroke={O} strokeWidth="3" />
        <text x="0" y="-58" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="24" fill="#333">{t}</text>
        <path d="M-50 -30 q20 -14 40 0" stroke={O} strokeWidth="5" fill="none" />
      </g>
    ))}
    {[[630, 740, '#ffd23f', 'CEREAL', 10], [180, 740, '#e86d12', 'PASTA', -18]].map(([x, y, c, t, r], i) => (
      <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
        <path d="M-80 -240 L80 -230 L86 0 L-84 0 Z" fill={c as string} stroke={O} strokeWidth="7" />
        <text x="0" y="-120" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#fff" stroke={O} strokeWidth="1.5">{t}</text>
        <path d="M-80 -180 q30 20 60 -6" stroke={O} strokeWidth="5" fill="none" />
      </g>
    ))}
  </S>
);

/** Еда на кухонном столе (ряд) */
export const FoodOnTable: React.FC<{y: number}> = ({y}) => (
  <g>
    {[[150, '#c23b3b', 'SOUP'], [270, '#c23b3b', 'SOUP'], [390, '#3f8f4a', 'BEANS'], [690, '#e7a72a', 'SOUP'], [810, '#3f8f4a', 'BEANS']].map(([x, c, t], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <rect x="-48" y="-120" width="96" height="120" rx="10" fill={c as string} stroke={O} strokeWidth="6" />
        <rect x="-48" y="-88" width="96" height="50" fill="#fbfaf5" stroke={O} strokeWidth="3" />
        <text x="0" y="-55" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#333">{t}</text>
      </g>
    ))}
    {[[540, '#ffd23f', 'CEREAL'], [960, '#e86d12', 'PASTA']].map(([x, c, t], i) => (
      <g key={i} transform={`translate(${x},${y})`}>
        <rect x="-70" y="-230" width="140" height="230" fill={c as string} stroke={O} strokeWidth="7" />
        <text x="0" y="-110" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#fff" stroke={O} strokeWidth="1.5">{t}</text>
      </g>
    ))}
  </g>
);

/** Плюшевый заяц Лили */
export const Bunny: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
    <ellipse cx="-30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(-12 -30 -170)" />
    <ellipse cx="30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(14 30 -170)" />
    <ellipse cx="-30" cy="-170" rx="9" ry="44" fill="#f5b6c8" stroke="none" transform="rotate(-12 -30 -170)" />
    <circle cx="0" cy="-80" r="56" fill="#f2e6ee" />
    <ellipse cx="0" cy="10" rx="64" ry="70" fill="#f2e6ee" />
    <circle cx="-20" cy="-88" r="7" fill={O} /><circle cx="20" cy="-88" r="7" fill={O} />
    <path d="M-8 -66 q8 8 16 0" fill="none" strokeWidth="4" /><ellipse cx="0" cy="-72" rx="7" ry="5" fill="#f5b6c8" strokeWidth="3" />
    <rect x="-60" y="-30" width="120" height="16" rx="8" fill="#5bc0be" strokeWidth="4" />
    <path d="M-30 40 h20 v14 h-20z" fill="#5bc0be" strokeWidth="3" />
  </g>
);

/** Плед */
export const Blanket: React.FC<{y: number}> = ({y}) => (
  <g transform={`translate(0,${y})`}>
    <path d="M60 0 Q540 -60 1020 0 L1060 700 L20 700 Z" fill="#8e5aa8" stroke={O} strokeWidth="10" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${100 + i * 120} -20 L${80 + i * 125} 700`} stroke="#a974c2" strokeWidth="26" />)}
    {Array.from({length: 4}).map((_, i) => <path key={i} d={`M40 ${100 + i * 150} Q540 ${60 + i * 150} 1040 ${100 + i * 150}`} stroke="#6e4386" strokeWidth="14" fill="none" />)}
  </g>
);

/** Капли энергетика / пота */
export const Drops: React.FC<{x: number; y: number; n?: number; c?: string; speed?: number}> = ({x, y, n = 4, c = '#7fe07a', speed = 1}) => {
  const f = useCurrentFrame();
  return (
    <g>{Array.from({length: n}).map((_, i) => { const p = ((f * speed + i * 11) % 40) / 40; return <path key={i} d={`M${x + i * 14} ${y + p * 160} q-8 14 0 20 q8 -6 0 -20z`} fill={c} stroke={O} strokeWidth="2" opacity={1 - p} />; })}</g>
  );
};

/** Пиво в руке Митча / банка крупно */
export const BeerCanHand: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <CanSvg c={2} s={2.2} />
  </g>
);
