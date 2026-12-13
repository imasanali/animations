import React from 'react';
import type {EyeState, Mouth} from '../lib/anim';

/**
 * Универсальная «кукла» канала: толстый чёрный контур, плоская заливка, большая голова.
 * Система координат: ноги в (0,0), рост ~900 единиц вверх. Всё рисуется кодом.
 */
export const INK = '#1b1b1f';
export const SW = 7; // толщина контура

export type Brow = 'neutral' | 'sad' | 'angry' | 'raised';
export type ArmPose = 'down' | 'hold' | 'wave' | 'phone' | 'up' | 'hip';

export type Spec = {
  skin: string;
  skinShade: string;
  iris: string;
  hair: (p: {}) => React.ReactNode;        // слой волос поверх головы
  hairBack?: React.ReactNode;              // слой волос за головой
  torso: string; torsoShade: string;
  legs: string; shoes: string;
  extras?: React.ReactNode;                // очки, щетина, шапка и т.п. поверх лица
  torsoDetail?: React.ReactNode;
  sleeve?: string;
  scale?: number;                          // ребёнок меньше
  headR?: number;
  glasses?: boolean;
  gapTooth?: boolean;
  stubble?: boolean;
};

export type PuppetProps = {
  spec: Spec;
  eyes?: EyeState;
  brows?: Brow;
  mouth?: Mouth;
  look?: number;          // взгляд по горизонтали -1..1
  armL?: ArmPose; armR?: ArmPose;
  tilt?: number;          // наклон головы, градусы
  breathe?: number;       // 0..1 фаза дыхания
  tears?: boolean;
  holding?: React.ReactNode; // предмет в руках (рисуется перед телом)
  bust?: boolean;         // обрезать ниже пояса (для крупных планов)
};

const Eye: React.FC<{x: number; state: EyeState; iris: string; look: number; glasses?: boolean}> = ({x, state, iris, look}) => {
  const rx = 34, ry = state === 'wide' ? 44 : 40;
  if (state === 'closed') return <path d={`M${x - 30},-640 Q${x},-624 ${x + 30},-640`} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />;
  const lid = state === 'half' ? 0.5 : 0;
  const ir = state === 'wide' ? 20 : 24;
  const id = `clip${x}`;
  return (
    <g>
      <clipPath id={id}><ellipse cx={x} cy={-650} rx={rx} ry={ry} /></clipPath>
      <ellipse cx={x} cy={-650} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + look * 12} cy={-646} r={ir} fill={iris} />
        <circle cx={x + look * 12} cy={-646} r={ir * 0.55} fill={INK} />
        <circle cx={x + look * 12 + 8} cy={-655} r={6} fill="#fff" />
        {lid > 0 && <rect x={x - rx} y={-650 - ry} width={rx * 2} height={ry * 2 * lid} fill="#c99a78" />}
      </g>
      <ellipse cx={x} cy={-650} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={SW - 1} />
      {lid > 0 && <line x1={x - rx + 2} x2={x + rx - 2} y1={-650 - ry + ry * 2 * lid} y2={-650 - ry + ry * 2 * lid} stroke={INK} strokeWidth={SW - 1} />}
    </g>
  );
};

const MouthShape: React.FC<{m: Mouth; gap?: boolean}> = ({m, gap}) => {
  const y = -560;
  const line = (d: string) => <path d={d} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" />;
  const open = (w: number, h: number, teeth = true, tongue = true) => (
    <g>
      <ellipse cx={0} cy={y} rx={w} ry={h} fill="#5a1f24" stroke={INK} strokeWidth={SW} />
      {tongue && h > 10 && <ellipse cx={0} cy={y + h * 0.55} rx={w * 0.6} ry={h * 0.4} fill="#e2707a" />}
      {teeth && h > 8 && <rect x={-w * 0.7} y={y - h + 2} width={w * 1.4} height={Math.min(10, h * 0.5)} fill="#fff" />}
      {teeth && gap && h > 8 && <rect x={-5} y={y - h + 2} width={10} height={Math.min(10, h * 0.5)} fill="#5a1f24" />}
    </g>
  );
  switch (m) {
    case 'X': return line(`M-22,${y} Q0,${y + 4} 22,${y}`);
    case 'A': return open(14, 7, false, false);
    case 'B': return open(24, 12);
    case 'C': return open(28, 20);
    case 'D': return open(32, 28);
    case 'E': return open(22, 30, false);
    case 'smile': return line(`M-30,${y - 6} Q0,${y + 22} 30,${y - 6}`);
    case 'frown': return line(`M-26,${y + 8} Q0,${y - 10} 26,${y + 8}`);
    case 'open_smile': return <path d={`M-36,${y - 10} Q0,${y + 46} 36,${y - 10} Z`} fill="#5a1f24" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  }
};

const browD: Record<Brow, [string, string]> = {
  neutral: ['M-102,-712 Q-75,-722 -48,-714', 'M48,-714 Q75,-722 102,-712'],
  sad: ['M-104,-702 Q-80,-716 -50,-724', 'M50,-724 Q80,-716 104,-702'],
  angry: ['M-104,-724 Q-78,-716 -46,-700', 'M46,-700 Q78,-716 104,-724'],
  raised: ['M-102,-734 Q-75,-748 -48,-736', 'M48,-736 Q75,-748 102,-734'],
};

const Arm: React.FC<{side: -1 | 1; pose: ArmPose; skin: string; sleeve: string}> = ({side, pose, skin, sleeve}) => {
  const rot: Record<ArmPose, number> = {down: 8, hold: -40, wave: 160, phone: 164, up: 175, hip: 35};
  const r = rot[pose] * side * -1;
  const len = pose === 'phone' ? 150 : 230;
  return (
    <g transform={`translate(${side * 108},-470) rotate(${r})`}>
      <rect x={-26} y={0} width={52} height={len * 0.6} rx={24} fill={sleeve} stroke={INK} strokeWidth={SW} />
      <rect x={-21} y={len * 0.5} width={42} height={len * 0.45} rx={20} fill={skin} stroke={INK} strokeWidth={SW} />
      <circle cx={0} cy={len * 0.98} r={28} fill={skin} stroke={INK} strokeWidth={SW} />
      {pose === 'phone' && <rect x={-22} y={len * 0.98 - 10} width={44} height={80} rx={8} fill="#222" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

const FRONT: ArmPose[] = ['phone', 'wave', 'up', 'hold'];

export const Puppet: React.FC<PuppetProps> = ({spec: s, eyes = 'open', brows = 'neutral', mouth = 'X', look = 0, armL = 'down', armR = 'down', tilt = 0, breathe = 0, tears, holding, bust}) => {
  const b = Math.sin(breathe * Math.PI * 2) * 4;
  const sleeve = s.sleeve ?? s.torso;
  return (
    <g transform={`scale(${s.scale ?? 1})`}>
      {/* ноги */}
      {!bust && (
        <g>
          <rect x={-78} y={-250} width={66} height={235} rx={18} fill={s.legs} stroke={INK} strokeWidth={SW} />
          <rect x={12} y={-250} width={66} height={235} rx={18} fill={s.legs} stroke={INK} strokeWidth={SW} />
          <ellipse cx={-48} cy={-10} rx={48} ry={20} fill={s.shoes} stroke={INK} strokeWidth={SW} />
          <ellipse cx={48} cy={-10} rx={48} ry={20} fill={s.shoes} stroke={INK} strokeWidth={SW} />
        </g>
      )}
      <g transform={`translate(0,${b})`}>
        {/* руки за телом */}
        {!FRONT.includes(armL) && <Arm side={-1} pose={armL} skin={s.skin} sleeve={sleeve} />}
        {!FRONT.includes(armR) && <Arm side={1} pose={armR} skin={s.skin} sleeve={sleeve} />}
        {/* туловище */}
        <path d="M-125,-470 Q-130,-505 -90,-512 L90,-512 Q130,-505 125,-470 L118,-235 Q0,-220 -118,-235 Z" fill={s.torso} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-118,-300 L118,-300 L118,-235 Q0,-220 -118,-235 Z" fill={s.torsoShade} opacity={0.5} />
        {s.torsoDetail}
        {holding}
        {/* шея */}
        <rect x={-30} y={-540} width={60} height={50} fill={s.skinShade} stroke={INK} strokeWidth={SW} />
        {/* голова */}
        <g transform={`rotate(${tilt},0,-540)`}>
          {s.hairBack}
          <ellipse cx={-148} cy={-610} rx={22} ry={32} fill={s.skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={148} cy={-610} rx={22} ry={32} fill={s.skin} stroke={INK} strokeWidth={SW} />
          <path d="M-150,-660 Q-152,-800 0,-805 Q152,-800 150,-660 L146,-580 Q140,-510 0,-505 Q-140,-510 -146,-580 Z" fill={s.skin} stroke={INK} strokeWidth={SW} />
          {s.stubble && (
            <g fill="#6b4a3a" opacity={0.55}>
              {Array.from({length: 70}).map((_, i) => {
                const a = (i * 137.5) % 360, rr = 40 + ((i * 53) % 90);
                const x = Math.cos((a * Math.PI) / 180) * rr * 1.1, y = -560 + Math.abs(Math.sin((a * Math.PI) / 180)) * rr * 0.45;
                return <circle key={i} cx={x} cy={y} r={3} />;
              })}
            </g>
          )}
          <Eye x={-75} state={eyes} iris={s.iris} look={look} />
          <Eye x={75} state={eyes} iris={s.iris} look={look} />
          {s.glasses && (
            <g fill="none" stroke={INK} strokeWidth={SW}>
              <circle cx={-75} cy={-650} r={52} /><circle cx={75} cy={-650} r={52} /><line x1={-23} x2={23} y1={-655} y2={-655} />
            </g>
          )}
          <path d={browD[brows][0]} stroke={INK} strokeWidth={SW + 3} fill="none" strokeLinecap="round" />
          <path d={browD[brows][1]} stroke={INK} strokeWidth={SW + 3} fill="none" strokeLinecap="round" />
          <path d="M-8,-615 Q-14,-590 4,-588" stroke={INK} strokeWidth={SW - 2} fill="none" strokeLinecap="round" />
          <MouthShape m={mouth} gap={s.gapTooth} />
          {tears && (
            <g fill="#8fd0ff" stroke={INK} strokeWidth={3}>
              <path d="M-90,-605 q-8,30 0,60 q8,-30 0,-60" /><path d="M90,-605 q-8,30 0,60 q8,-30 0,-60" />
            </g>
          )}
          {s.hair({})}
          {s.extras}
        </g>
        {FRONT.includes(armL) && <Arm side={-1} pose={armL} skin={s.skin} sleeve={sleeve} />}
        {FRONT.includes(armR) && <Arm side={1} pose={armR} skin={s.skin} sleeve={sleeve} />}
      </g>
    </g>
  );
};
