import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import data8 from '../data/ep08.json';
import '../ep03/coat';
import '../ep04/rigfix';
import '../ep05/rig5';
import '../ep07/townsfolk';
import './cast8';
import {RigProps} from '../characters/Rig';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {BG, Kitchen} from '../ep01/sets';
import {TitleCard, Sparkles} from '../ep01/overlays';
import {S, Night} from '../ep02/sets';
import {handPt, svgStr} from '../ep02/props2';
import {Seg, Clip} from '../ep02/Ep02';
import {FrostWindow, Flurry} from '../ep03/props3';
import {FrostDigit} from '../ep04/props4';
import {Mixer} from '../ep05/props5';
import {PickupSide} from '../ep02/props2';
import {
  L, at, lin, easeOut, walkAt, O, R, talk, Words, HookText, SeriesTag, NextTag, KitchenMorning, Lamp, TableFront, Desk,
  PIEBOX, CASH, armTo, mixArm, SUV2, Pie, Caption, W,
} from '../ep07/Ep07';
import {
  DinerOut, DinerIn, Counter, BoothBack, BoothTable, LuckysOut, BackRoom, HangLamp, CardTable, LilyRoom, HallHook, NewsTV, HouseNight,
  SPOON, POT, NAPKIN, ENVELOPE, MATCHBOX, FORK, PIN, HAMMER, STICKER, BOXSTACK, MUG, BAG,
  PlanBox, NapkinDeal, Piggy, LilyEnvelope, MatchboxBig, Magnet,
} from './sets8';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const DATA = data8 as unknown as Data;
export const EP08_FRAMES = Math.round(DATA.duration * FPS);
export const useLines = (n: number | string): L[] => {
  const s = DATA.shots.find((x) => String(x.shot) === String(n))!;
  return DATA.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
/** сдвиг реплики внутрь сегмента */
export const sh = (l: L | undefined, c: number): L | undefined => (l ? {...l, from: l.from - c, to: l.to - c} : undefined);

/* ===================================== ХЕЛПЕРЫ ===================================== */
/** за столом/стойкой: пояс рига (y≈300 в координатах рига) на уровне waistY */
export const behind = (x: number, waistY: number, h: number, waist = 300) => ({x, y: waistY + (h * (490 - waist)) / 520, h});
/** точка на теле рига (в координатах рига 360×520) → экран */
export const pt = (p: {x: number; y: number; h: number}, rx: number, ry: number): [number, number] => [p.x + (rx - 180) * (p.h / 520), p.y - (490 - ry) * (p.h / 520)];
type SP = {d: number};
/** куртка Рэя в руке (держится за воротник) */
export const JACKET = (cx: number, cy: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2.4" strokeLinejoin="round">
  <path d="M-30 0 Q0 -8 30 0 L46 160 Q0 172 -46 160 Z" fill="#6e5236" /><path d="M-30 0 Q0 18 30 0 L26 14 Q0 30 -26 14 Z" fill="#c9b48a" /><path d="M0 12 V164" strokeWidth="1.6" /><rect x="14" y="80" width="22" height="24" rx="3" fill="#5e452c" /></g>);
export const KitchenDay: React.FC<{blur?: number}> = ({blur = 2}) => <KitchenMorning digit="0" blur={blur} />;
export const KitchenLate: React.FC<{blur?: number}> = ({blur = 3}) => (<><BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.5} /></>);
/** миска с хлопьями на столе */
const Bowl: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="6"><path d="M-90 -20 Q-86 50 0 56 Q86 50 90 -20 Z" fill="#2f6db5" /><ellipse cx="0" cy="-20" rx="90" ry="22" fill="#f4ecd4" />
    {[-50, -20, 10, 40, -30, 20].map((k, i) => <circle key={i} cx={k} cy={-24 + (i % 2) * 6} r="9" fill="#e0a83a" strokeWidth="3" />)}</g>
);
export const MugOnTable: React.FC<{x: number; y: number; s?: number; spill?: number}> = ({x, y, s = 1, spill = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="6">
    {spill > 0 ? <ellipse cx={20} cy="48" rx={60 + spill * 200} ry={12 + spill * 30} fill="#5a3a22" /> : null}
    <rect x="-50" y="-60" width="100" height="110" rx="10" fill="#fbfaf5" /><path d="M50 -40 q40 0 40 30 q0 30 -40 30" fill="none" strokeWidth="9" />
    <ellipse cx="0" cy="-58" rx="46" ry="10" fill="#5a3a22" />
    {spill > 0 ? <path d={`M-48 -56 q-6 ${40 + spill * 60} 4 ${100 + spill * 10} M40 -56 q10 50 0 104`} stroke="#5a3a22" strokeWidth="14" fill="none" /> : null}
  </g>
);
export const Hat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="6"><ellipse cx="0" cy="0" rx="120" ry="26" fill="#111" /><path d="M-70 -4 Q-70 -90 0 -96 Q70 -90 70 -4 Z" fill="#111" /><rect x="-70" y="-30" width="140" height="16" fill="#3a2a20" /></g>
);
export const Steam: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <S><g opacity={Math.max(0, 1 - t)}><ellipse cx={x + t * 80} cy={y - t * 60} rx={30 + t * 70} ry={20 + t * 40} fill="#fff" opacity=".6" /></g></S>
);
/** спичечный коробок на столе */
export const BoxOnTable: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="4"><rect x="-40" y="-14" width="80" height="28" rx="4" fill="#1f6a3e" /><text x="0" y="8" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="18" fill="#ffd23f" stroke="none">LUCKY'S</text></g>
);
const PaperOnTable: React.FC<{x: number; y: number; kind: 'env' | 'list' | 'napkin'}> = ({x, y, kind}) => (
  <g transform={`translate(${x},${y})`} stroke={O} strokeWidth="5">
    {kind === 'env' ? <><path d="M-80 -24 L80 -24 L96 24 L-96 24 Z" fill="#efe4cf" /><rect x="-50" y="-40" width="100" height="22" fill="#8fc38f" /></> : null}
    {kind === 'list' ? <><path d="M-70 -26 L80 -26 L100 26 L-90 26 Z" fill={W} /><path d="M-60 -10 H70 M-64 4 H74 M-68 16 H60" stroke="#999" strokeWidth="3" /></> : null}
    {kind === 'napkin' ? <><path d="M-50 -20 L50 -20 L62 20 L-62 20 Z" fill="#fff" /><path d="M-36 -6 H30 M-40 6 H34" stroke="#2f6db5" strokeWidth="3" /></> : null}
  </g>
);
/** табличка с текстом посередине */
export const Big: React.FC<{text: React.ReactNode; from?: number; top?: number; size?: number; bg?: string; color?: string}> = ({text, from = 0, top = 300, size = 80, bg = YELLOW, color = '#111'}) => {
  const f = useCurrentFrame(); if (f < from) return null; const s = easeOut(f, from, from + 8, 1.6, 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, background: bg, border: '7px solid #000', borderRadius: 20, padding: '8px 30px', transform: `scale(${s}) rotate(-3deg)`, boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>{text}</div>
  </div>);
};
const DebtSwap: React.FC<{at: number}> = ({at: t0}) => {
  const f = useCurrentFrame(); const k = f >= t0; const s = k ? easeOut(f, t0, t0 + 8, 1.5, 1) : 1;
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#111', background: '#fff', border: '6px solid #000', borderRadius: 18, padding: '8px 28px', transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>
      {k ? <><span style={{color: '#c23b3b'}}>$5,372</span> · 2 DAYS</> : <>$4,872 · TODAY</>}
    </div>
    {k ? <div style={{marginTop: 16, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#fff', background: '#c23b3b', border: '6px solid #000', borderRadius: 16, padding: '4px 22px', transform: `scale(${s})`}}>DEC 24 · NOON</div> : null}
  </div>);
};

/* ===================================== КАДРЫ ===================================== */
const SHOT: Record<string, React.FC<SP>> = {
  /* ХУК: иней «0», PAY DAY, Рэй у окна */
  1: ({d}) => {
    const [l] = useLines(1); const f = useCurrentFrame();
    const z = interpolate(f, [0, 55, 95], [3.1, 2.9, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const fist = easeOut(f, 120, 140, 0, 1);
    return (<>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '21% 42%'}}>
        <KitchenDay blur={0} />
        <S><g transform="translate(230,790)"><rect x="-170" y="-210" width="340" height="420" fill="#fff" opacity=".35" /></g></S>
        <S><FrostDigit text="0" x={230} y={900} k={1} /></S>
        <R name="ray_clean" x={600} y={2010} h={1700} emotion="angry" eyes="half" face="rest" seed={1} tilt={-3}
          la={mixArm([-6, 1], [-30, 0.55], fist)} ra={mixArm([6, 1], [30, 0.55], fist)} over={fist > 0.5} />
        <TableFront y={1560} />
      </AbsoluteFill>
      {f < 70 ? <HookText lines={[<span key="p" style={{color: '#ff5a3c'}}>PAY DAY.</span>]} top={1180} size={190} /> : null}
      {f < 70 ? <Big text={<>$4,872 · TODAY</>} from={4} top={270} size={70} bg="#fff" color="#c23b3b" /> : null}
      {f >= 70 ? <Words ls={[l]} bubble={{y: 420}} /> : null}
    </>);
  },
  /* завтрак: Лили крутит ложкой, Дана наливает кофе */
  2: ({d}) => {
    const f = useCurrentFrame(); const lilyP = behind(400, 1500, 1150, 440); const sp = Math.sin(f / 6);
    const ra: [number, number] = [-20 + sp * 8, 0.8]; const h = handPt('lily', 'r', ra[0], ra[1]);
    const dana = {x: 840, y: 2010, h: 1700};
    const pa = armTo('dana', dana.x, dana.y, dana.h, 'l', 740, 1360); const ph = handPt('dana', 'l', pa[0], pa[1]);
    return (<>
      <Camera dur={d} zoom={[1, 1.05]}>
        <KitchenDay blur={2} />
        <R name="ray_clean" x={140} y={1990} h={1680} emotion="worried" eyes="open" face="rest" seed={3} tilt={4} la={[-4, 1]} ra={[4, 1]} />
        <R name="lily" {...lilyP} emotion="sad" eyes="half" face="rest" seed={2} tilt={-4} la={[-25, 0.8]} ra={ra} hold={SPOON(h[0], h[1], 20 + sp * 25)} front="r" />
        <R name="dana" {...dana} emotion="worried" eyes="open" face="rest" seed={4} tilt={-3} la={pa} over="l" hold={POT(ph[0], ph[1], -30)} front="l" />
        <TableFront y={1500} />
        <S><Bowl x={440} y={1490} s={0.9} /><MugOnTable x={700} y={1470} s={0.7} /></S>
      </Camera>
      <SeriesTag text="OTHER LIFE · EPISODE 8" from={4} />
    </>);
  },
  /* Лили: «человек в чёрной машине придёт к нам?» */
  3: ({d}) => {
    const [l] = useLines(3); const f = useCurrentFrame(); const sp = Math.sin(f / 8);
    const p = behind(540, 1500, 2300, 440); const ra: [number, number] = [-12 + sp * 4, 0.75]; const h = handPt('lily', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <KitchenDay blur={7} />
      <R name="lily" {...p} talk={talk(l)} emotion="worried" eyes="half" face="frown" seed={5} tilt={-6} la={[-20, 0.7]} ra={ra} hold={SPOON(h[0], h[1], 10)} front="r" />
      <TableFront y={1500} />
      <S><Bowl x={600} y={1500} s={1.5} /></S>
    </Camera><Words ls={[l]} subsY={1620} /></>);
  },
  /* кофе переливается: Дана замерла */
  4: ({d}) => {
    const f = useCurrentFrame(); const k = lin(f, 6, d, 0, 1);
    const p = {x: 640, y: 2240, h: 2100}; const pa = armTo('dana', p.x, p.y, p.h, 'l', 560, 1240); const ph = handPt('dana', 'l', pa[0], pa[1]);
    const [px, py] = pt(p, ph[0], ph[1]);
    return (<Camera dur={d} zoom={[1, 1.06]}>
      <KitchenDay blur={6} />
      <R name="dana" {...p} emotion="worried" eyes="wide" face="shock" seed={6} tilt={6} la={pa} over="l" hold={POT(ph[0], ph[1], -40)} front="l" />
      <TableFront y={1560} />
      <S><path d={`M${px + 75} ${py + 30} Q${px + 90} ${py + 150} 470 1480`} stroke="#5a3a22" strokeWidth="16" fill="none" /><MugOnTable x={470} y={1550} s={1.1} spill={k} /></S>
    </Camera>);
  },
  /* Рэй присел рядом с Лили, рука на плече */
  5: ({d}) => {
    const [l] = useLines(5); const f = useCurrentFrame(); const k = easeOut(f, 0, 18, 0, 1);
    const lily = behind(380, 1560, 1350, 440);
    const ray = {x: 760, y: 1990 + k * 420, h: 1800};
    const sh0 = pt(lily, 214, 360);
    const la = mixArm([-6, 1], armTo('ray', ray.x, ray.y, ray.h, 'l', sh0[0], sh0[1]), easeOut(f, 10, 28, 0, 1));
    return (<><Camera dur={d} zoom={[1.02, 1.1]} origin="55% 45%">
      <KitchenDay blur={4} />
      <R name="lily" {...lily} emotion="worried" eyes="open" face="rest" seed={7} tilt={6} la={[-25, 0.8]} ra={[25, 0.8]} />
      <R name="ray_clean" {...ray} talk={talk(l)} emotion="sad" eyes="open" face="smile" seed={8} tilt={-7} la={la} over="l" />
      <TableFront y={1560} />
      <S><Bowl x={330} y={1550} s={0.95} /></S>
    </Camera><Words ls={[l]} subsY={1700} /></>);
  },
  /* Дана: «Ray. No.» */
  6: ({d}) => {
    const [l] = useLines(6);
    return (<><Camera dur={d} zoom={[1.04, 1.12]}>
      <KitchenDay blur={9} />
      <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="worried" eyes="wide" face="frown" seed={9} tilt={5} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй снимает куртку с крючка, надевает; «'Ray used to'?» */
  7: ({d}) => {
    const [lr, ld] = useLines(7); const f = useCurrentFrame(); const c = ld ? ld.from - 8 : d;
    const ray = {x: 560, y: 1990, h: 1700};
    const HOOK: [number, number] = [300, 980];
    const reach = easeOut(f, 0, 14, 0, 1) - easeOut(f, 18, 30, 0, 1);
    const la = mixArm([-6, 1], armTo('ray', ray.x, ray.y, ray.h, 'l', HOOK[0], HOOK[1] + 40), Math.max(0, reach));
    const hasCoat = f >= 16; const worn = f >= 46;
    const lh = handPt('ray', 'l', la[0], la[1]);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.05]}>
        <KitchenDay blur={3} />
        <S><rect x="200" y="920" width="200" height="22" fill="#6a4a33" stroke={O} strokeWidth="6" /><path d="M300 942 V972 Q300 990 318 986" fill="none" stroke="#c9a04a" strokeWidth="9" strokeLinecap="round" />
          {!hasCoat ? <g transform="translate(300,975) scale(3.27)" dangerouslySetInnerHTML={{__html: JACKET(0, 0)}} /> : null}</S>
        <R name={worn ? 'ray_clean_coat' : 'ray_clean'} {...ray} talk={talk(lr)} emotion="neutral" eyes="half" face="rest" seed={10} tilt={worn ? 0 : -4}
          la={worn ? [-6, 1] : hasCoat ? mixArm(la, [-10, 1], easeOut(f, 16, 30, 0, 1)) : la} ra={[6, 1]}
          hold={hasCoat && !worn ? JACKET(...handPt('ray', 'l', ...(mixArm(la, [-10, 1], easeOut(f, 16, 30, 0, 1)) as [number, number]))) : undefined} front="l" />
        <R name="dana" x={930} y={2000} h={1680} emotion="worried" eyes="open" face="rest" seed={11} tilt={-6} la={[-6, 1]} ra={[-20, 0.9]} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.06, 1.16]}>
        <KitchenDay blur={9} />
        <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(sh(ld, c))} emotion="raised" eyes="half" face="rest" seed={12} tilt={-8} />
      </Camera></Seg>
      <Words ls={[lr, ld]} subsY={1500} />
    </>);
  },
  /* бизнес-план на коробке из-под хлопьев */
  8: ({d}) => {
    const [l] = useLines(8); const f = useCurrentFrame(); const k = lin(f, 6, d - 20, 0, 1);
    const py = -190 + Math.min(5, Math.floor(k * 6)) * 120; const px = -200 + ((f * 23) % 360);
    return (<><Camera dur={d} zoom={[1, 1.07]}><Desk><PlanBox k={k} />
      <g transform={`translate(${540 + px},${960 + py - 40}) rotate(-35)`}><rect x="-12" y="-200" width="24" height="200" rx="6" fill="#2f6db5" stroke={O} strokeWidth="6" /><path d="M-12 0 L0 30 L12 0 Z" fill="#f3d9a8" stroke={O} strokeWidth="5" /></g>
    </Desk></Camera><Words ls={[l]} bubble={{y: 330}} /></>);
  },
  /* Дана в форме закалывает бейдж ROSIE'S, берёт сумку */
  9: ({d}) => {
    const [l] = useLines(9); const f = useCurrentFrame();
    const p = {x: 540, y: 2060, h: 1850};
    const pin = easeOut(f, 0, 20, 0, 1) - easeOut(f, 40, 56, 0, 1);
    const CH = pt(p, 210, 232);
    const ra = mixArm([8, 1], armTo('dana', p.x, p.y, p.h, 'r', CH[0], CH[1]), Math.max(0, pin));
    const bag = f > 60;
    const la: [number, number] = bag ? [-40 * easeOut(f, 60, 76, 0, 1) - 6, 1] : [-6, 1];
    const rh = handPt('dana', 'r', ra[0], ra[1]); const lh = handPt('dana', 'l', la[0], la[1]);
    const badgeOn = f >= 40;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenDay blur={4} />
      <R name="dana_work" {...p} talk={talk(l)} emotion="worried" eyes="open" face="rest" seed={13} tilt={-3} ra={ra} la={la}
        hold={(badgeOn ? '' : `<g transform="translate(${rh[0] - 12},${rh[1] - 14})"><rect width="26" height="14" rx="3" fill="#fbfaf5" stroke="#262421" stroke-width="1.6"/></g>`) + (bag ? BAG(lh[0], lh[1] + 20) : '')} front />
      {badgeOn ? <S><g transform={`translate(${CH[0]},${CH[1]}) scale(${p.h / 520})`}><rect x="-14" y="-8" width="28" height="15" rx="3" fill="#fbfaf5" stroke={O} strokeWidth="1.6" /><text x="0" y="3" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="6.5" fill="#c23b3b">ROSIE'S</text></g></S> : null}
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй смотрит на коробку с пирогом, берёт её */
  10: ({d}) => {
    const [l] = useLines(10); const f = useCurrentFrame();
    const p = {x: 600, y: 2000, h: 1700};
    const BOX: [number, number] = [380, 1480];
    const reach = easeOut(f, 50, 66, 0, 1); const has = f >= 66;
    const la = has ? mixArm(armTo('ray', p.x, p.y, p.h, 'l', BOX[0], BOX[1]), [-40, 0.65], easeOut(f, 66, 82, 0, 1)) : mixArm([-6, 1], armTo('ray', p.x, p.y, p.h, 'l', BOX[0], BOX[1]), reach);
    const lh = handPt('ray', 'l', la[0], la[1]);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenDay blur={4} />
      <R name="ray_clean_coat" {...p} talk={talk(l)} emotion={f > 20 ? 'happy' as RigProps['emotion'] : 'neutral'} eyes="open" face="smile" seed={14} tilt={-5}
        la={la} hold={has ? PIEBOX(lh[0], lh[1] - 4, 1.3) : undefined} front={has ? 'l' : undefined} over={reach > 0.2 && !has ? 'l' : undefined} />
      <TableFront y={1500} />
      {!has ? <S><g transform={`translate(${BOX[0]},${BOX[1]}) scale(3.4)`} dangerouslySetInnerHTML={{__html: PIEBOX(0, 0, 1)}} /></S> : null}
    </Camera>
    {f > 12 && f < 50 ? <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 200, transform: `scale(${easeOut(f, 12, 20, 0, 1)})`}}>💡</div> : null}
    <Words ls={[l]} subsY={1620} /></>);
  },
  /* Rosie's Diner: снаружи → внутри, Рози ворчит */
  11: ({d}) => {
    const [l] = useLines(11); const f = useCurrentFrame(); const c = 64;
    const wR = walkAt(f, 0, c, 80, 470, 500); const wD = walkAt(f, 0, c, -40, 360, 500);
    const rosie = behind(620, 1350, 1600);
    const page = Math.floor(f / 18) % 2;
    const la: [number, number] = [-35, 0.6]; const lh = handPt('rosie', 'l', la[0], la[1]);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.04]}>
        <BG><DinerOut /></BG>
        <R name="dana_work" x={wD.x} y={1460} h={480} walk={wD.walk} emotion="neutral" eyes="open" seed={15} />
        <R name="ray_clean_coat" x={wR.x} y={1470} h={500} walk={wR.walk} emotion="neutral" eyes="open" seed={16} la={[-40, 0.65]} hold={PIEBOX(...handPt('ray', 'l', -40, 0.65), 1.2)} front="l" />
        <Flurry a={0.6} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <BG blur={2}><DinerIn /></BG>
        <R name="rosie" {...rosie} talk={talk(sh(l, c))} emotion="angry" eyes="half" face="frown" seed={17} tilt={4} la={la} ra={[-30 + page * 10, 0.6]}
          hold={`<g transform="translate(${lh[0] + 8},${lh[1] - 30})"><rect x="-16" y="-20" width="34" height="44" fill="#fbfaf5" stroke="#262421" stroke-width="1.8"/><path d="M-10 -8 H12 M-10 0 H12 M-10 8 H8" stroke="#2f6db5" stroke-width="1.4"/></g>`} front over />
        <S><Counter y={1330} x0={-40} /></S>
      </Camera></Seg>
      <Words ls={[l]} subsY={1560} />
    </>);
  },
  /* посетитель в кабинке */
  12: ({d}) => {
    const [l] = useLines(12); const f = useCurrentFrame();
    const p = behind(560, 1400, 1700);
    const ra: [number, number] = [-40 + Math.sin(f / 10) * 6, 0.6]; const rh = handPt('tf_otto', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.07]}>
      <BG blur={6}><DinerIn /></BG>
      <S><BoothBack x={560} y={1400} /></S>
      <R name="tf_otto" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={18} tilt={-8} ra={ra} hold={FORK(rh[0], rh[1], 20)} front="r" la={[-10, 0.8]} />
      <S><BoothTable x={560} y={1400} /></S>
    </Camera><Words ls={[l]} subsY={1640} /></>);
  },
  /* Рози пробует пирог */
  13: ({d}) => {
    const f = useCurrentFrame();
    const rosie = behind(700, 1330, 1550); const ray = {x: 170, y: 1900, h: 1480}; const dana = behind(980, 1330, 1450);
    const PIE: [number, number] = [470, 1300];
    const toPie = easeOut(f, 8, 22, 0, 1); const toMouth = easeOut(f, 26, 40, 0, 1);
    const mouth = pt(rosie, 196, 130);
    const ra = mixArm(mixArm([6, 1], armTo('rosie', rosie.x, rosie.y, rosie.h, 'l', PIE[0] + 40, PIE[1] - 20), toPie), armTo('rosie', rosie.x, rosie.y, rosie.h, 'l', mouth[0] - 30, mouth[1] + 30), toMouth);
    const rh = handPt('rosie', 'l', ra[0], ra[1]);
    const chew = f > 40 && f < 80 ? Math.abs(Math.sin(f / 3)) : 0;
    return (<Camera dur={d} zoom={[1, 1.1]} origin="55% 55%">
      <BG blur={3}><DinerIn /></BG>
      <R name="dana_work" {...dana} emotion="worried" eyes="open" face="rest" seed={19} tilt={-4} />
      <R name="rosie" {...rosie} emotion={f > 44 ? 'raised' : 'neutral'} eyes={f > 42 && f < 92 ? 'closed' : 'open'} face={chew > 0.5 ? 'smile' : 'rest'} seed={20} tilt={f > 44 ? -6 : 2}
        la={ra} hold={FORK(rh[0], rh[1], toMouth > 0.5 ? 140 : 20, toPie > 0.9)} front="l" over="l" />
      <S><Counter y={1330} x0={330} /></S>
      <S><Pie x={PIE[0]} y={PIE[1]} s={0.85} cut={f > 22} steam /><g transform="translate(470,1330) scale(3.2)" dangerouslySetInnerHTML={{__html: `<path d="M-40 8 L-34 -10 H34 L40 8 Z" fill="#efe6d6" stroke="#262421" stroke-width="2.2"/>`}} /></S>
      <R name="ray_clean_coat" {...ray} emotion="neutral" eyes="open" face="smile" seed={21} tilt={4} la={[-6, 1]} ra={[-14, 1]} />
    </Camera>);
  },
  /* Рэй ведёт переговоры, двигает салфетку */
  14: ({d}) => {
    const [l] = useLines(14); const f = useCurrentFrame();
    const ray = {x: 250, y: 2150, h: 1950}; const rosie = behind(860, 1380, 1650);
    const nx = lin(f, 40, 120, 470, 660); const NAP: [number, number] = [nx, 1385];
    const ra = mixArm([8, 1], armTo('ray', ray.x, ray.y, ray.h, 'r', NAP[0], NAP[1] - 10), easeOut(f, 20, 36, 0, 1) - easeOut(f, 130, 146, 0, 1));
    const touching = f > 34 && f < 132;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={3}><DinerIn /></BG>
      <R name="rosie" {...rosie} emotion="raised" eyes="half" face="rest" seed={22} tilt={-4} la={[-30, 0.6]} ra={[30, 0.6]} over />
      <S><Counter y={1380} x0={400} /></S>
      <S><g transform={`translate(${NAP[0]},${NAP[1]})`}><path d="M-60 -16 L60 -16 L70 16 L-70 16 Z" fill="#fff" stroke={O} strokeWidth="5" /><text x="0" y="8" textAnchor="middle" fontFamily="PatrickHand" fontSize="26" fill="#2f6db5">$5 → $40</text></g></S>
      <R name="ray_clean_coat" {...ray} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={23} tilt={8} ra={ra} over={touching ? 'r' : undefined} />
    </Camera><Words ls={[l]} subsY={1560} /></>);
  },
  /* Рози щурится: «Can she do that?» */
  15: ({d}) => {
    const [l] = useLines(15);
    return (<><Camera dur={d} zoom={[1.04, 1.14]}>
      <BG blur={9}><DinerIn /></BG>
      <R name="rosie" {...at('rosie', 540, 820, 3000)} talk={talk(l)} emotion="raised" eyes="half" face="rest" seed={24} tilt={6} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Дана: «I can do thirty.» — кладёт блокнот на стойку */
  16: ({d}) => {
    const [l] = useLines(16); const f = useCurrentFrame();
    const p = behind(540, 1400, 2300);
    const put = easeOut(f, 0, 14, 0, 1); const PAD = pt(p, 120, 330);
    const la = mixArm([-30, 0.7], armTo('dana', p.x, p.y, p.h, 'l', 380, 1400), put);
    const lh = handPt('dana', 'l', la[0], la[1]);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={7}><DinerIn /></BG>
      <R name="dana_work" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={25} tilt={-4} la={la} over="l" hold={put < 1 ? `<g transform="translate(${lh[0]},${lh[1] - 10})"><rect x="-12" y="-16" width="24" height="30" fill="#fbfaf5" stroke="#262421" stroke-width="1.6"/></g>` : undefined} front="l" />
      <S><Counter y={1400} x0={-40} /></S>
      {put >= 1 ? <S><g transform="translate(380,1400)"><path d="M-70 -14 L70 -14 L80 14 L-80 14 Z" fill="#fbfaf5" stroke={O} strokeWidth="5" /></g></S> : null}
    </Camera><Words ls={[l]} subsY={1620} />{PAD ? null : null}</>);
  },
  /* салфетка со сделкой → рукопожатие через стойку */
  17: ({d}) => {
    const f = useCurrentFrame(); const c = 46;
    const ray = {x: 220, y: 1900, h: 1500}; const rosie = behind(760, 1330, 1550); const dana = behind(990, 1330, 1450);
    const M: [number, number] = [500, 1190];
    const k = easeOut(f, c + 2, c + 16, 0, 1); const shake = f > c + 16 ? Math.sin(f / 2.2) * 12 : 0;
    const raR = mixArm([8, 1], armTo('ray', ray.x, ray.y, ray.h, 'r', M[0] - 20, M[1] + shake), k);
    const laRo = mixArm([-8, 1], armTo('rosie', rosie.x, rosie.y, rosie.h, 'l', M[0] + 20, M[1] + shake), k);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.05]}><Desk c="#e8ebee"><NapkinDeal k={lin(f, 0, c - 6, 0, 1)} /></Desk></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]}>
        <BG blur={3}><DinerIn /></BG>
        <R name="dana_work" {...dana} emotion="happy" eyes="open" face="smile" seed={26} tilt={-4} />
        <R name="rosie" {...rosie} emotion="happy" eyes="open" face="smile" seed={27} tilt={-3} la={laRo} over="l" />
        <S><Counter y={1330} x0={330} /></S>
        <R name="ray_clean_coat" {...ray} emotion="happy" eyes="open" face="smile" seed={28} tilt={4} ra={raR} over="r" />
      </Camera></Seg>
      {f > c + 10 ? <Big text={<span style={{color: '#1f8f4a'}}>+$540 / WEEK</span>} from={c + 10} top={300} size={92} bg="#fff" /> : null}
      {f > c + 10 ? <Sparkles x={540} y={420} r={360} n={10} /> : null}
    </>);
  },
  /* Lucky's снаружи: внедорожник, Рэй у двери */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame();
    const w = walkAt(f, 0, 50, 1180, 760, 640);
    const p = {x: w.x, y: 1600, h: 640};
    const pocket = easeOut(f, 120, 138, 0, 1) - easeOut(f, 150, 166, 0, 1);
    const CH = pt(p, 160, 220);
    const ra = mixArm([8, 1], armTo('ray', p.x, p.y, p.h, 'l', CH[0], CH[1]), Math.max(0, pocket));
    const rh = handPt('ray', 'l', ra[0], ra[1]);
    const breath = ((f - 70) % 60) / 40;
    return (<><Camera dur={d} zoom={[1.25, 1.45]} origin="62% 72%">
      <BG><LuckysOut /></BG>
      <S><SUV2 x={-30} y={1600} s={1.75} /></S>
      <R name="ray_clean_coat" {...p} walk={w.walk} flip={f < 50} emotion="neutral" eyes="half" face="rest" seed={29} la={f > 110 ? ra : [-6, 1]} over={pocket > 0.1 ? 'l' : undefined}
        hold={pocket > 0.1 && f < 140 ? NAPKIN(rh[0], rh[1], 0, 1.2) : undefined} front={pocket > 0.1 ? 'l' : undefined} />
      {f > 70 && breath >= 0 && breath <= 1 ? <Steam x={p.x + 20} y={p.y - p.h * 0.8} t={breath} /> : null}
      <Flurry a={0.5} />
    </Camera><Words ls={[l]} bubble={{y: 420}} /></>);
  },
  /* задняя комната: громилы, обыск */
  19: ({d}) => {
    const f = useCurrentFrame();
    const ray = {x: 470, y: 1900, h: 1480};
    const big = walkAt(f, 60, 84, 760, 1000, 1700); const beard = {x: 180, y: 1880, h: 1500};
    const pat = f < 54 ? Math.abs(Math.sin(f / 5)) : 0;
    const T1 = pt(ray, 140, 220 + pat * 80); const T2 = pt(ray, 140, 260 + pat * 60);
    const la = f < 54 ? armTo('goon_beard', beard.x, beard.y, beard.h, 'r', T1[0], T1[1]) : ([6, 1] as [number, number]);
    const nod = f > 54 && f < 70 ? Math.sin((f - 54) / 2.5) * 6 : 0;
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><BackRoom /></BG>
      <R name="goon_big" x={big.x} y={1880} h={1700} walk={big.walk} emotion="angry" eyes="half" face="rest" seed={30} la={[-14, 1]} ra={[14, 1]} />
      <R name="ray_clean_coat" {...ray} emotion="neutral" eyes="half" face="rest" seed={31} la={[-30, 0.9]} ra={[30, 0.9]} />
      <R name="goon_beard" {...beard} emotion="angry" eyes="half" face="rest" seed={32} tilt={nod + 4} ra={la} over="r" la={f < 54 ? armTo('goon_beard', beard.x, beard.y, beard.h, 'l', T2[0] - 160, T2[1]) : [-6, 1]} />
    </Camera>);
  },
  /* Винс целиком: пересчитывает деньги */
  20: ({d}) => {
    const [l] = useLines(20); const f = useCurrentFrame();
    const p = behind(560, 1390, 1850);
    const flick = Math.floor(f / 7) % 2;
    const la: [number, number] = [-38, 0.55]; const ra: [number, number] = [38 - flick * 10, 0.55];
    const lh = handPt('vince', 'l', la[0], la[1]); const rh = handPt('vince', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1.0, 1.12]} origin="50% 40%">
      <BG blur={2}><BackRoom /></BG>
      <S><HangLamp x={560} y={120} /></S>
      <R name="vince" {...p} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={33} tilt={-4} la={la} ra={ra}
        hold={CASH(lh[0], lh[1], 10) + CASH(lh[0] + 4, lh[1] - 4, 6) + CASH(rh[0], rh[1], -14 - flick * 10)} front over />
      <S><CardTable y={1390} /><Hat x={260} y={1440} s={1.1} /></S>
    </Camera><Words ls={[l]} subsY={1640} /></>);
  },
  /* Рэй садится напротив, кладёт на стол конверт, лист и салфетку */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame();
    const ray = behind(270, 1390, 1500); const vince = behind(820, 1390, 1500);
    const SPOTS: [number, number, 'env' | 'list' | 'napkin'][] = [[430, 1440, 'env'], [560, 1470, 'list'], [690, 1450, 'napkin']];
    const step = (i: number) => 8 + i * 26;
    const cur = SPOTS.findIndex((_, i) => f < step(i) + 22);
    const i = cur < 0 ? -1 : cur;
    const u = i >= 0 ? f - step(i) : 0;
    const reach = i >= 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, u / 22))) : 0;
    const tgt = i >= 0 ? SPOTS[i] : SPOTS[2];
    const ra = mixArm([20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'r', tgt[0] - 10, tgt[1] - 10), reach);
    const rh = handPt('ray', 'r', ra[0], ra[1]);
    const placed = SPOTS.filter((_, k) => f >= step(k) + 11);
    const inHand = i >= 0 && u < 11 ? (tgt[2] === 'env' ? ENVELOPE(rh[0], rh[1]) : tgt[2] === 'list' ? NAPKIN(rh[0], rh[1], 0, 1.3) : NAPKIN(rh[0], rh[1], 10, 1)) : undefined;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><BackRoom /></BG>
      <S><HangLamp x={540} y={120} /></S>
      <R name="vince" {...vince} emotion="neutral" eyes="half" face="smile" seed={34} tilt={4} la={[-30, 0.6]} ra={[30, 0.6]} over />
      <R name="ray_clean_coat" {...ray} talk={talk(l)} emotion="neutral" eyes="open" face="rest" seed={35} tilt={-3} ra={ra} hold={inHand} front={inHand ? 'r' : undefined} over={reach > 0.1 ? 'r' : undefined} la={[-20, 0.7]} />
      <S><CardTable y={1390} cash={false} />{placed.map(([x, y, kind]) => <PaperOnTable key={kind} x={x} y={y} kind={kind} />)}</S>
    </Camera><Words ls={[l]} subsY={1660} /></>);
  },
  /* громила шагает вперёд — Винс поднимает ладонь */
  22: ({d}) => {
    const f = useCurrentFrame();
    const ray = behind(300, 1390, 1500); const vince = behind(820, 1390, 1500);
    const g = walkAt(f, 0, 14, 70, 170, 1750);
    const crack = f > 14 && f < 30;
    const up = easeOut(f, 20, 30, 0, 1);
    return (<Camera dur={d} zoom={[1.04, 1.08]} shake={crack ? 4 : 0}>
      <BG blur={3}><BackRoom /></BG>
      <R name="goon_big" x={g.x} y={1840} h={1750} walk={g.walk} emotion="angry" eyes="half" face="grit" seed={36} la={crack ? [-40, 0.6] : [-10, 1]} ra={crack ? [40, 0.6] : [10, 1]} over={crack} />
      <S><HangLamp x={540} y={120} /></S>
      <R name="ray_clean_coat" {...ray} emotion="neutral" eyes="open" face="rest" seed={37} la={[-20, 0.7]} ra={[20, 0.7]} />
      <R name="vince" {...vince} emotion="neutral" eyes="half" face="smile" seed={38} tilt={4} la={[-30, 0.6]} ra={mixArm([30, 0.6], [-150, 0.75], up)} />
      <S><CardTable y={1390} cash={false} /><PaperOnTable x={430} y={1440} kind="env" /><PaperOnTable x={560} y={1470} kind="list" /><PaperOnTable x={690} y={1450} kind="napkin" /></S>
    </Camera>);
  },
  /* Рэй крупно: «Break my legs…» + реакция Винса */
  23: ({d}) => {
    const [l] = useLines(23); const c = 206;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.02, 1.2]} origin="50% 40%">
        <BG blur={9}><BackRoom /></BG>
        <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="rest" seed={39} tilt={-2} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.05, 1.12]}>
        <BG blur={9}><BackRoom /></BG>
        <R name="vince" {...at('vince', 540, 820, 3000)} emotion="raised" eyes="half" face="smile" seed={40} tilt={5} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* Винс читает салфетку, улыбается */
  24: ({d}) => {
    const [l] = useLines(24); const f = useCurrentFrame();
    const p = behind(540, 1500, 2500);
    const ra = armTo('vince', p.x, p.y, p.h, 'r', 700, 1180); const rh = handPt('vince', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.1]} origin="50% 40%">
      <BG blur={6}><BackRoom /></BG>
      <R name="vince" {...p} talk={talk(l)} emotion={f > 36 ? 'raised' : 'neutral'} eyes="half" face={f > 30 ? 'smile' : 'rest'} seed={41} tilt={f > 30 ? -6 : 2} ra={ra} hold={NAPKIN(rh[0] - 6, rh[1] - 14, -10, 1.6)} front="r" over="r" />
      <S><CardTable y={1500} cash={false} /></S>
    </Camera><Words ls={[l]} subsY={1660} /></>);
  },
  /* Винс кладёт перед Рэем коробок LUCKY'S */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame();
    const p = behind(620, 1420, 1900);
    const lean = easeOut(f, 0, 20, 0, 1);
    const SPOT: [number, number] = [380, 1500];
    const slide = easeOut(f, 6, 30, 0, 1) - easeOut(f, 44, 60, 0, 1);
    const la = mixArm([-30, 0.6], armTo('vince', p.x, p.y + lean * 40, p.h, 'l', SPOT[0] + 20, SPOT[1] - 10), Math.max(0, slide));
    const lh = handPt('vince', 'l', la[0], la[1]);
    const onTable = f >= 30;
    return (<><Camera dur={d} zoom={[1.02, 1.14]} origin="45% 55%">
      <BG blur={4}><BackRoom /></BG>
      <S><HangLamp x={600} y={120} /></S>
      <R name="vince" x={p.x} y={p.y + lean * 40} h={p.h} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={42} tilt={-lean * 8} la={la} over="l" ra={[30, 0.6]}
        hold={!onTable ? MATCHBOX(lh[0], lh[1], -10, 1.3) : undefined} front={!onTable ? 'l' : undefined} />
      <S><CardTable y={1420} cash /><Hat x={880} y={1480} s={1} />{onTable ? <BoxOnTable x={SPOT[0]} y={SPOT[1]} s={1.4} /> : null}</S>
    </Camera><Words ls={[l]} subsY={1660} /></>);
  },
  /* рукопожатие над столом → новый срок */
  26: ({d}) => {
    const f = useCurrentFrame();
    const ray = behind(280, 1390, 1550); const vince = behind(810, 1390, 1550);
    const M: [number, number] = [545, 1260];
    const k = easeOut(f, 2, 16, 0, 1); const sq = f > 16 && f < 56 ? Math.sin(f / 2.5) * 10 : 0;
    const raR = mixArm([20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'r', M[0] - 22, M[1] + sq), k);
    const laV = mixArm([-30, 0.6], armTo('vince', vince.x, vince.y, vince.h, 'l', M[0] + 22, M[1] + sq), k);
    const pick = f > 60; const lr = easeOut(f, 60, 74, 0, 1);
    const laR = mixArm([-20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'l', 380, 1430), Math.sin(Math.PI * Math.min(1, lr)));
    const lhR = handPt('ray', 'l', laR[0], laR[1]);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={3}><BackRoom /></BG>
      <S><HangLamp x={545} y={120} /></S>
      <R name="vince" {...vince} emotion="neutral" eyes="half" face="smile" seed={43} tilt={3} la={laV} over="l" ra={[30, 0.6]} />
      <R name="ray_clean_coat" {...ray} emotion="angry" eyes="open" face="rest" seed={44} tilt={-3} ra={raR} over="r" la={pick ? laR : [-20, 0.7]}
        hold={pick && lr > 0.5 && lr < 1 ? MATCHBOX(lhR[0], lhR[1], 0, 1.3) : undefined} front={pick ? 'l' : undefined} />
      <S><CardTable y={1390} cash={false} />{!(pick && lr > 0.5) ? <BoxOnTable x={380} y={1450} s={1.3} /> : null}</S>
    </Camera>
    <DebtSwap at={34} />
    </>);
  },
  /* ночь работы: Дана раскатывает тесто, миксер, ряды пирогов; Рэй клеит наклейки */
  27: ({d}) => {
    const f = useCurrentFrame();
    const dana = behind(360, 1500, 1500); const ray = behind(820, 1500, 1500);
    const roll = Math.sin(f / 5);
    const P: [number, number] = [360 + roll * 50, 1500];
    const la = armTo('dana', dana.x, dana.y, dana.h, 'l', P[0] - 70, P[1] - 30); const ra = armTo('dana', dana.x, dana.y, dana.h, 'r', P[0] + 70, P[1] - 30);
    const lh = handPt('dana', 'l', la[0], la[1]); const rh = handPt('dana', 'r', ra[0], ra[1]);
    const st = Math.floor(f / 18); const u = (f % 18) / 18;
    const B: [number, number] = [700 + (st % 3) * 60, 1480];
    const raR = mixArm([20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'l', B[0], B[1] - 20), Math.sin(Math.PI * u));
    const n = Math.min(10, 2 + Math.floor(f / 10));
    return (<Camera dur={d} zoom={[1, 1.06]}>
      <KitchenLate blur={3} /><Lamp x={540} y={1100} a={0.4} />
      <S><Mixer x={150} y={1080} s={0.8} clean={1} whisk /></S>
      <R name="dana" {...dana} emotion="happy" eyes="open" face="smile" seed={45} tilt={-4} la={la} ra={ra} over hold={PIN((lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2, 0)} front />
      <R name="ray_clean" {...ray} emotion="happy" eyes="open" face="smile" seed={46} tilt={4} la={raR} over="l" ra={[20, 0.7]} hold={u < 0.5 ? STICKER(...handPt('ray', 'l', raR[0], raR[1])) : undefined} front="l" />
      <TableFront y={1500} />
      <S>
        <ellipse cx={P[0]} cy={1510} rx="150" ry="26" fill="#f3e2c0" stroke={O} strokeWidth="5" />
        {Array.from({length: n}).map((_, i) => <Pie key={i} x={-30 + (i % 5) * 70} y={1600 + Math.floor(i / 5) * 60} s={0.32} />)}
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${700 + i * 60},1505) scale(2.3)`} dangerouslySetInnerHTML={{__html: PIEBOX(0, 0, 1) + (st > i ? STICKER(-14, 0) : '')}} />)}
      </S>
    </Camera>);
  },
  /* Митч забирает коробки к пикапу с магнитом */
  28: ({d}) => {
    const [l] = useLines(28); const f = useCurrentFrame();
    const salute = f > 20 && f < 100 ? easeOut(f, 20, 30, 0, 1) : 0;
    const take = f >= 112;
    const w = walkAt(f, 118, d, 360, 760, 760);
    const mitch = {x: take ? w.x : 360, y: 1500, h: 760};
    const ra: [number, number] = take ? [-30, 0.65] : mixArm([10, 1], [-155, 0.8], salute);
    const la: [number, number] = take ? [30, 0.65] : [-8, 1];
    const rh = handPt('mitch', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1.15, 1.2]} origin="55% 70%">
      <BG><HouseNight /></BG>
      <S><PickupSide x={1240} y={1560} s={1.25} glass={1} lights={false} /><Magnet x={950} y={1380} s={0.7} /></S>
      {!take ? <S><g transform="translate(520,1310) scale(3)" dangerouslySetInnerHTML={{__html: BOXSTACK(0, 0, 3)}} /></S> : null}
      <R name="mitch" {...mitch} walk={take ? w.walk : undefined} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={47} ra={ra} la={la}
        hold={take ? BOXSTACK((rh[0] + handPt('mitch', 'l', la[0], la[1])[0]) / 2, rh[1] - 4, 3) : undefined} front={take} over={salute > 0.3 ? 'r' : undefined} />
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} subsY={1640} /></>);
  },
  /* Лили: копилка, конверт, коробок LUCKY'S */
  29: ({d}) => {
    const [l] = useLines(29); const f = useCurrentFrame();
    const A = 96, B = 150, C = 196;
    const lily = {x: 560, y: 1860, h: 1380};
    const up = easeOut(f, 6, 24, 0, 1); const hit = f >= 30;
    const ra: [number, number] = hit ? mixArm([-160, 0.9], [-40, 0.7], easeOut(f, 28, 32, 0, 1)) : mixArm([20, 0.8], [-160, 0.9], up);
    const rh = handPt('lily', 'r', ra[0], ra[1]);
    const coins = Math.min(1140, Math.round(lin(f, 44, A - 6, 0, 1140)));
    const fall = easeOut(f, C + 4, C + 20, 0, 1);
    const lw = walkAt(f, C, C + 30, 1150, 760, 1000);
    return (<>
      <Seg a={0} b={A}><Camera dur={A} zoom={[1, 1.05]} shake={f > 30 && f < 36 ? 10 : 0}>
        <BG blur={2}><LilyRoom /></BG><Night a={0.35} /><Lamp x={560} y={1300} a={0.35} />
        <R name="lily_pj" {...lily} emotion={hit ? 'worried' : 'angry'} eyes={hit ? 'wide' : 'half'} face={hit ? 'shock' : 'grit'} seed={48} ra={ra} hold={HAMMER(rh[0], rh[1], ra[0] < -90 ? 170 : 60)} front="r" over="r" la={[-20, 0.8]} />
        <S><Piggy x={560} y={1800} s={1} broken={hit ? 1 : 0} /></S>
      </Camera>
      {f > 44 ? <Big text={<>${(coins / 100).toFixed(2)}</>} from={44} top={340} size={110} bg="#fff" color="#1f8f4a" /> : null}
      </Seg>
      <Seg a={A} b={B}><Camera dur={B - A} zoom={[1, 1.06]}><Desk c="#b8a6d0"><LilyEnvelope x={540} y={960} s={1.4} write={lin(f, A + 4, B - 12, 0, 1)} />
        <g transform={`translate(${540 + lin(f, A + 4, B - 12, -260, 260)},${1110}) rotate(-30)`}><rect x="-12" y="-220" width="24" height="220" rx="6" fill="#c23b3b" stroke={O} strokeWidth="6" /><path d="M-12 0 L0 30 L12 0 Z" fill="#f3d9a8" stroke={O} strokeWidth="5" /></g>
      </Desk></Camera></Seg>
      <Seg a={B} b={C + 40}><Camera dur={C + 40 - B} zoom={[1, 1.04]}>
        <BG blur={2}><HallHook /></BG><Night a={0.45} />
        <S><g transform={`translate(${650 + fall * 40},${880 + fall * 900}) rotate(${fall * 200}) scale(2.2)`} dangerouslySetInnerHTML={{__html: MATCHBOX(0, 0, 0, 1)}} /></S>
        {f >= C ? <R name="lily_pj" x={lw.x} y={1900} h={1000} walk={lw.walk} flip emotion="worried" eyes="wide" face="rest" seed={49} /> : null}
      </Camera></Seg>
      <Seg a={C + 40} b={d}><Camera dur={d - C - 40} zoom={[1, 1.1]}><Desk c="#6a5a48"><MatchboxBig x={540} y={980} s={1.2} rot={-6} />
        <g transform="translate(330,1260) rotate(-20)"><path d="M-60 120 L-50 -20 Q-46 -40 -20 -40 H40 Q60 -40 60 -10 L70 120 Z" fill="#efc4a0" stroke={O} strokeWidth="7" /></g>
      </Desk></Camera></Seg>
      <Words ls={[l]} bubble={{y: 420}} />
    </>);
  },
  /* кухня ночью: Дана изучает Рэя */
  30: ({d}) => {
    const [l] = useLines(30); const f = useCurrentFrame();
    const dana = behind(320, 1500, 1650); const ray = behind(790, 1500, 1650);
    const C = pt(dana, 180, 300);
    const la = armTo('dana', dana.x, dana.y, dana.h, 'l', C[0] - 10, C[1] - 40); const ra = armTo('dana', dana.x, dana.y, dana.h, 'r', C[0] + 10, C[1] - 40);
    const lh = handPt('dana', 'l', la[0], la[1]);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenLate blur={3} /><Lamp x={560} y={1050} a={0.45} />
      <S>{Array.from({length: 6}).map((_, i) => <g key={i} transform={`translate(${80 + i * 170},${1180 - (i % 2) * 40}) scale(2.2)`} dangerouslySetInnerHTML={{__html: BOXSTACK(0, 0, 2 + (i % 2))}} />)}</S>
      <R name="dana" {...dana} talk={talk(l)} emotion="raised" eyes="open" face="rest" seed={50} tilt={-4} la={la} ra={ra} over hold={MUG(lh[0] + 10, lh[1] - 4)} front />
      <R name="ray_clean" {...ray} emotion="neutral" eyes="open" face="rest" seed={51} tilt={3} la={[-20, 0.7]} ra={[20, 0.7]} />
      <TableFront y={1500} />
    </Camera><Words ls={[l]} subsY={1640} /></>);
  },
  /* «Who are you?» */
  31: ({d}) => {
    const [l] = useLines(31);
    return (<><Camera dur={d} zoom={[1.08, 1.22]} origin="50% 40%">
      <KitchenLate blur={10} /><Lamp x={540} y={800} a={0.35} />
      <R name="dana" {...at('dana', 540, 820, 3100)} talk={talk(l)} emotion="sad" eyes="open" face="rest" seed={52} tilt={-3} />
    </Camera><Words ls={[l]} subsY={1520} /></>);
  },
  /* Рэй открывает рот — включается телевизор: Трент */
  32: ({d}) => {
    const [l] = useLines(32); const f = useCurrentFrame(); const c = 22;
    const glow = f < c ? lin(f, 8, 14, 0, 1) : 0;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.1, 1.14]}>
        <KitchenLate blur={10} />
        <R name="ray_clean" {...at('ray', 540, 860, 3000)} emotion="worried" eyes="open" face="shock" seed={53} tilt={2} />
        <AbsoluteFill style={{background: '#5aa8ff', opacity: glow * 0.25, mixBlendMode: 'screen'}} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.1]}>
        <S><NewsTV t={f} /></S>
        <Clip c="inset(460px 80px 780px 80px)">
          <R name="trent" x={540} y={1560} h={1000} talk={talk(sh(l, c))} emotion="happy" eyes="open" face="smile" seed={54} tilt={Math.sin(f / 20) * 3} ra={[-60 + Math.sin(f / 8) * 15, 0.7]} over="r" la={[-6, 1]} />
        </Clip>
        <S><NewsTV t={f} fg /></S>
      </Camera></Seg>
      <Words ls={[l]} subsY={1340} />
    </>);
  },
  /* «That's... mine.» — «What's yours?» */
  33: ({d}) => {
    const [lr, ld] = useLines(33); const f = useCurrentFrame(); const c = ld ? ld.from - 8 : d;
    const turn = easeOut(f, 0, 14, 1, 0);
    const tv = 0.18 + 0.08 * Math.sin(f / 3);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.1, 1.3]} origin="50% 38%">
        <KitchenLate blur={10} />
        <R name="ray_clean" {...at('ray', 540 + turn * 60, 860, 3000)} talk={talk(lr)} emotion="angry" eyes="half" face="rest" seed={55} tilt={-4 + turn * 10} flip={turn > 0.5} />
        <AbsoluteFill style={{background: '#5aa8ff', opacity: tv, mixBlendMode: 'screen'}} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.06, 1.14]}>
        <KitchenLate blur={10} />
        <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(sh(ld, c))} emotion="worried" eyes="wide" face="rest" seed={56} tilt={5} />
        <AbsoluteFill style={{background: '#5aa8ff', opacity: tv * 0.7, mixBlendMode: 'screen'}} />
      </Camera></Seg>
      <Words ls={[lr, ld]} subsY={1500} />
    </>);
  },
  end: ({d}) => <TitleCard d={d} label="EPISODE 8"><NextTag text="EPISODE 9 — TOMORROW ▶" /></TitleCard>,
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX: Record<string, Cue[]> = {
  1: [[0, 'hit', 0.9], [0, 'tick', 0.4], [60, 'whoosh', 0.4]], 2: [[0, 'fridge', 0.3]], 3: [[0, 'tick', 0.25]], 4: [[0, 'water', 0.5]],
  6: [[0, 'hit', 0.35]], 7: [[16, 'creak', 0.4], [46, 'whoosh', 0.3]], 8: [[0, 'paper', 0.5], [100, 'paper', 0.4]], 9: [[20, 'click', 0.4]],
  10: [[12, 'pop', 0.5], [60, 'paper', 0.4]], 11: [[0, 'wind', 0.3], [64, 'hum', 0.25], [64, 'creak', 0.3]], 12: [[0, 'hum', 0.2]],
  13: [[0, 'tick', 0.45], [0, 'hum', 0.2]], 14: [[0, 'hum', 0.2], [40, 'paper', 0.3]], 15: [[0, 'hum', 0.2]], 16: [[10, 'paper', 0.4]],
  17: [[0, 'paper', 0.5], [56, 'clink', 0.6], [60, 'jackpot', 0.35]], 18: [[0, 'wind', 0.35]], 19: [[0, 'roar', 0.2], [0, 'hum', 0.3]],
  20: [[0, 'hum', 0.25], [0, 'roar', 0.12], ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Cue => [10 + k * 14, 'paper', 0.12])], 21: [[0, 'hum', 0.2], [19, 'paper', 0.4], [45, 'paper', 0.4], [71, 'paper', 0.4]],
  22: [[16, 'crash', 0.25], [16, 'hit', 0.45]], 23: [[0, 'hum', 0.18], [0, 'heart', 0.3]], 24: [[0, 'paper', 0.3], [0, 'hum', 0.18]], 25: [[30, 'click', 0.5], [0, 'hum', 0.18]],
  26: [[34, 'hit', 0.8]], 27: [[0, 'hum', 0.3], [0, 'buzz', 0.12]], 28: [[0, 'wind', 0.3]], 29: [[30, 'crash', 0.6], [34, 'clink', 0.5], [50, 'clink', 0.3], [96, 'paper', 0.4], [200, 'click', 0.4], [236, 'heart', 0.5]],
  30: [[0, 'tick', 0.25]], 31: [[0, 'tick', 0.3]], 32: [[18, 'click', 0.6], [22, 'roar', 0.25]], 33: [[0, 'hit', 0.5]],
  end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const NIGHT = ['27', '28', '29', '30', '31', '32', '33'];
export const Ep08: React.FC = () => {
  const data = DATA;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const m0 = fromOf('2'); const tense = fromOf('18'); const calm = fromOf('27'); const cliff = fromOf('30'); const stop = fromOf('32'); const endFrom = fromOf('end');
  const theme = (a: number, b: number, v: number) => (
    <Sequence from={a} durationInFrames={b - a}>
      <Audio src={staticFile('music/theme.wav')} loop volume={(f) => (speaking(f + a) ? v * 0.45 : v) * interpolate(f, [0, 30, b - a - 20, b - a], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </Sequence>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {data.shots.map((s) => {
        const C = SHOT[String(s.shot)];
        return C ? (
          <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
            <C d={s.frames} />
            {String(s.shot) !== 'end' ? <Grade vignette={NIGHT.includes(String(s.shot)) ? 0.6 : 0.4} /> : null}
            {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
              <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
            ))}
          </Sequence>
        ) : null;
      })}
      {data.lines.filter((l) => !l.missing).map((l) => (
        <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep08/lines/${l.line}.wav`)} /></Sequence>
      ))}
      <Sequence from={0} durationInFrames={m0}><Audio src={staticFile('sfx/drone.wav')} volume={0.28} loop /></Sequence>
      {theme(m0, tense + 10, 0.18)}
      <Sequence from={tense} durationInFrames={calm - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence>
      {theme(calm, cliff + 10, 0.16)}
      <Sequence from={cliff} durationInFrames={stop - cliff}><Audio src={staticFile('sfx/drone.wav')} volume={0.2} loop /></Sequence>
      <Sequence from={stop} durationInFrames={endFrom - stop}><Audio src={staticFile('sfx/drone.wav')} volume={0.32} loop /></Sequence>
      <Sequence from={endFrom} durationInFrames={T - endFrom}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.2 * interpolate(f, [0, 10, T - endFrom - 20, T - endFrom], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
    </AbsoluteFill>
  );
};
