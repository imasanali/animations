import React from 'react';
import {INK, SW} from '../characters/Puppet';

/** Фоны и предметы. Все в системе координат кадра 1080×1920. */

export const MalibuRoad: React.FC<{scroll: number}> = ({scroll}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2f5c" /><stop offset="0.45" stopColor="#c76b6b" /><stop offset="0.7" stopColor="#f6b26b" />
      </linearGradient>
      <radialGradient id="sunglow"><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <circle cx={760} cy={760} r={260} fill="url(#sunglow)" opacity={0.7} />
    <circle cx={760} cy={760} r={110} fill="#fff1c1" />
    {/* горы — медленный параллакс */}
    <g transform={`translate(${-scroll * 0.15},0)`}>
      <path d="M-200,900 Q100,700 300,820 Q500,640 760,860 Q980,760 1300,900 L1300,960 L-200,960 Z" fill="#6b4a6e" />
    </g>
    {/* океан */}
    <rect y={900} width={1080} height={260} fill="#8a5c7a" />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={((i * 173 - scroll * 0.4) % 1300) - 100} y={930 + (i % 4) * 50} width={140 - (i % 3) * 30} height={6} rx={3} fill="#f7c58a" opacity={0.7} />
    ))}
    {/* отбойник — быстрый параллакс */}
    <rect y={1150} width={1080} height={16} fill="#d9d4dc" stroke={INK} strokeWidth={4} />
    {Array.from({length: 14}).map((_, i) => (
      <rect key={i} x={((i * 110 - scroll) % 1540 + 1540) % 1540 - 230} y={1150} width={14} height={70} fill="#bdb6c2" stroke={INK} strokeWidth={4} />
    ))}
    {/* дорога */}
    <rect y={1220} width={1080} height={700} fill="#b98a5e" />
    <rect y={1220} width={1080} height={300} fill="#8f8a86" />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={((i * 220 - scroll * 1.6) % 1760 + 1760) % 1760 - 220} y={1365} width={110} height={12} fill="#f1ede6" />
    ))}
  </g>
);

export const Convertible: React.FC<{wheel: number; children?: React.ReactNode}> = ({wheel, children}) => (
  <g>
    {children /* водитель за дверью */}
    <path d="M-330,-60 Q-320,-130 -200,-135 L-90,-140 L-30,-200 L10,-200 L-40,-140 L230,-130 Q330,-120 340,-60 L345,-10 Q0,10 -335,-10 Z" fill="#f4f4f2" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-300,-75 L300,-70" stroke="#c9c9c6" strokeWidth={8} />
    <rect x={300} y={-95} width={36} height={18} rx={6} fill="#ffe28a" stroke={INK} strokeWidth={4} />
    {[-210, 210].map((x) => (
      <g key={x} transform={`translate(${x},0) rotate(${wheel})`}>
        <circle r={62} fill="#222" stroke={INK} strokeWidth={SW} />
        <circle r={34} fill="#cfd3d8" stroke={INK} strokeWidth={5} />
        {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-30} stroke="#7b8088" strokeWidth={7} transform={`rotate(${a})`} />)}
      </g>
    ))}
  </g>
);

export const TruckFront: React.FC<{glow: number}> = ({glow}) => (
  <g>
    <defs><radialGradient id="hl"><stop offset="0" stopColor="#fffbe6" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0" /></radialGradient></defs>
    <rect x={-300} y={-420} width={600} height={520} rx={40} fill="#c8302d" stroke={INK} strokeWidth={SW + 2} />
    <rect x={-250} y={-380} width={500} height={200} rx={20} fill="#2a3442" stroke={INK} strokeWidth={SW} />
    <path d="M-230,-360 L-120,-360 L-220,-200 Z" fill="#fff" opacity={0.25} />
    <rect x={-200} y={-140} width={400} height={150} rx={12} fill="#e7e2dc" stroke={INK} strokeWidth={SW} />
    {[-110, -75, -40, -5, 30, 65, 100].map((y, i) => <line key={i} x1={-180} x2={180} y1={-120 + i * 20} y2={-120 + i * 20} stroke="#9a948e" strokeWidth={6} />)}
    {[-235, 235].map((x) => (
      <g key={x}>
        <circle cx={x} cy={-60} r={300 * glow} fill="url(#hl)" />
        <circle cx={x} cy={-60} r={42} fill="#fffbe6" stroke={INK} strokeWidth={SW} />
      </g>
    ))}
    <rect x={-320} y={90} width={640} height={40} rx={10} fill="#3a3a3a" stroke={INK} strokeWidth={SW} />
  </g>
);

export const Ceiling: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#d8ceb6" />
    <ellipse cx={330} cy={700} rx={260} ry={170} fill="#b8a27a" opacity={0.55} />
    <ellipse cx={380} cy={720} rx={150} ry={90} fill="#a08757" opacity={0.5} />
    <ellipse cx={820} cy={1300} rx={120} ry={80} fill="#b8a27a" opacity={0.4} />
    <path d="M100,1500 Q300,1420 420,1480 T760,1440" stroke="#8d7f63" strokeWidth={6} fill="none" />
    <line x1={620} y1={0} x2={620} y2={820} stroke={INK} strokeWidth={6} />
    <ellipse cx={620} cy={880} rx={48} ry={66} fill="#fff6d1" stroke={INK} strokeWidth={SW} />
    <rect x={596} y={800} width={48} height={30} fill="#888" stroke={INK} strokeWidth={5} />
  </g>
);

export const Hand: React.FC<{flip?: boolean; watch?: boolean}> = ({flip, watch}) => (
  <g transform={flip ? 'scale(-1,1)' : undefined}>
    <rect x={-130} y={120} width={260} height={700} rx={90} fill="#b8322f" stroke={INK} strokeWidth={SW + 2} />
    <path d="M-150,60 Q-160,-170 -110,-190 L-100,-330 Q-95,-370 -60,-368 Q-28,-365 -30,-325 L-28,-380 Q-22,-418 12,-416 Q46,-412 42,-372 L44,-350 Q52,-388 84,-384 Q116,-378 110,-336 L106,-270 Q118,-300 146,-292 Q172,-282 162,-240 L150,-40 Q140,110 0,130 Q-130,130 -150,60 Z" fill="#e3b08c" stroke={INK} strokeWidth={SW + 2} strokeLinejoin="round" />
    {[[-66, -340], [6, -388], [76, -356], [134, -262]].map(([x, y], i) => (
      <rect key={i} x={x - 16} y={y} width={32} height={22} rx={6} fill="#8d6b52" opacity={0.85} />
    ))}
    {watch && <rect x={-150} y={70} width={300} height={70} rx={14} fill="#3a3a3a" stroke={INK} strokeWidth={SW} />}
  </g>
);

export const LivingRoom: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#cdb894" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 95} y={0} width={4} height={1300} fill="#b9a17a" />)}
    <ellipse cx={260} cy={520} rx={140} ry={90} fill="#a88d62" opacity={0.4} />
    {/* дверной проём справа */}
    <rect x={760} y={420} width={300} height={940} fill="#4a3a2e" stroke={INK} strokeWidth={SW} />
    <rect x={780} y={440} width={260} height={920} fill="#2c231d" />
    {/* пол */}
    <rect y={1300} width={1080} height={620} fill="#8a7158" />
    <ellipse cx={420} cy={1560} rx={420} ry={120} fill="#7a5a48" opacity={0.6} />
    {/* окно с метелью */}
    <rect x={70} y={300} width={300} height={380} fill="#a9bdd0" stroke={INK} strokeWidth={SW} />
    <line x1={220} x2={220} y1={300} y2={680} stroke={INK} strokeWidth={SW} />
  </g>
);

export const Couch: React.FC = () => (
  <g>
    <rect x={-380} y={-260} width={760} height={190} rx={50} fill="#6f5a43" stroke={INK} strokeWidth={SW} />
    <rect x={-420} y={-120} width={840} height={180} rx={40} fill="#806a50" stroke={INK} strokeWidth={SW} />
    <rect x={-460} y={-200} width={110} height={260} rx={40} fill="#6f5a43" stroke={INK} strokeWidth={SW} />
    <rect x={350} y={-200} width={110} height={260} rx={40} fill="#6f5a43" stroke={INK} strokeWidth={SW} />
    {/* плед */}
    <path d="M-300,-130 Q-120,-170 40,-120 L60,50 L-280,50 Z" fill="#3e5a7a" stroke={INK} strokeWidth={SW} />
    {[-240, -180, -120, -60, 0].map((x) => <line key={x} x1={x} x2={x + 10} y1={-140} y2={50} stroke="#2c4560" strokeWidth={8} />)}
  </g>
);

export const Can: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <rect x={-26} y={-60} width={52} height={90} rx={8} fill="#c9ced6" stroke={INK} strokeWidth={5} />
    <rect x={-26} y={-30} width={52} height={30} fill="#3b6fb0" />
  </g>
);

export const Bathroom: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#cfd8d6" />
    {Array.from({length: 14}).map((_, r) =>
      Array.from({length: 8}).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 140 + (r % 2) * 70 - 70} y={r * 140} width={136} height={136} fill="none" stroke="#b5c1bf" strokeWidth={4} />
      )),
    )}
  </g>
);

/** Зеркало с трещиной. Отражение передаётся children-ом. */
export const Mirror: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={110} y={260} width={860} height={1180} rx={20} fill="#9aa7ad" stroke={INK} strokeWidth={SW + 6} />
    <clipPath id="mirrorclip"><rect x={130} y={280} width={820} height={1140} rx={10} /></clipPath>
    <g clipPath="url(#mirrorclip)">
      <rect x={130} y={280} width={820} height={1140} fill="#cfd8d6" />
      {children}
      <path d="M180,300 L420,560 M600,280 L520,520" stroke="#fff" strokeWidth={22} opacity={0.18} />
    </g>
    {/* трещина */}
    <g stroke="#f8f8f8" strokeWidth={5} fill="none" strokeLinecap="round">
      <path d="M700,520 L620,400 L640,300" /><path d="M700,520 L840,430 L950,450" />
      <path d="M700,520 L760,700 L740,820" /><path d="M700,520 L560,600 L470,580" /><path d="M700,520 L830,600" />
    </g>
    <circle cx={700} cy={520} r={14} fill="#fff" />
  </g>
);

export const Drawing: React.FC = () => (
  <g>
    <rect x={-120} y={-80} width={240} height={170} fill="#fff" stroke={INK} strokeWidth={6} transform="rotate(-4)" />
    <text x={-70} y={-35} fontSize={30} fontFamily="Comic Sans MS, cursive" fill="#d33">MY HERO</text>
  </g>
);
