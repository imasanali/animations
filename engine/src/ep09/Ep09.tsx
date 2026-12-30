import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import data9 from '../data/ep09.json';
import '../ep03/coat';
import '../ep04/rigfix';
import '../ep05/rig5';
import '../ep07/townsfolk';
import '../ep08/cast8';
import {Camera, Grade, YELLOW} from '../lib/ui';
import {BG} from '../ep01/sets';
import {TitleCard} from '../ep01/overlays';
import {S, Night} from '../ep02/sets';
import {handPt, hPhone, NeighborWall, NeighborWindowFrame, WIN, PickupSide} from '../ep02/props2';
import {Seg, Clip} from '../ep02/Ep02';
import {Flurry} from '../ep03/props3';
import {
  L, at, lin, easeOut, walkAt, O, R, talk, Words, HookText, SeriesTag, NextTag, KitchenMorning, Lamp, TableFront, Desk,
  PIEBOX, armTo, mixArm, Pie, FastFwd,
} from '../ep07/Ep07';
import {DinerIn, Counter, LuckysOut, BackRoom, HangLamp, CardTable, LilyRoom, HallHook, Piggy, LilyEnvelope, MatchboxBig, MATCHBOX, PIN, BOXSTACK} from '../ep08/sets8';
import {behind, pt, KitchenLate, Big, Steam, Hat} from '../ep08/Ep08';
import {
  Oven, DinerKitchen, SteelTable, DayStop, BusDoor, LuckysAlley, MathPad, PhoneBet, CashCounter, IOU,
  REMOTE, KEYS, FAT_ENV, PHONE9, DRAWING, MITCH_ENV,
} from './sets9';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const DATA = data9 as unknown as Data;
export const EP09_FRAMES = Math.round(DATA.duration * FPS);
const useLines = (n: number | string): L[] => {
  const s = DATA.shots.find((x) => String(x.shot) === String(n))!;
  return DATA.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const sh = (l: L | undefined, c: number): L | undefined => (l ? {...l, from: l.from - c, to: l.to - c} : undefined);
type SP = {d: number};

/* ===================================== ХЕЛПЕРЫ ===================================== */
const TVGlow: React.FC<{a: number}> = ({a}) => (a > 0 ? <AbsoluteFill style={{background: '#5aa8ff', opacity: a, mixBlendMode: 'screen'}} /> : null);
/** блокнот на столе */
const PadOnTable: React.FC<{x: number; y: number; s?: number; text?: string}> = ({x, y, s = 1, text}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="5">
    <path d="M-80 -26 L80 -26 L98 26 L-98 26 Z" fill="#fbfaf5" /><path d="M-66 -12 H70 M-70 2 H76 M-74 14 H60" stroke="#a9c3dd" strokeWidth="3" />
    {text ? <text x="0" y="8" textAnchor="middle" fontFamily="PatrickHand" fontSize="26" fill="#c23b3b" stroke="none">{text}</text> : null}
  </g>
);
/** счётчик денег сверху */
const Money: React.FC<{v: number; top?: number; color?: string; sub?: string}> = ({v, top = 250, color = '#1f8f4a', sub}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 76, color, background: '#fff', border: '7px solid #000', borderRadius: 20, padding: '6px 30px', boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>
      ${Math.round(v).toLocaleString('en-US')}<span style={{color: '#111', fontSize: 48}}> / $5,372</span>
    </div>
    {sub ? <div style={{marginTop: 12, fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, color: '#fff', background: '#222', borderRadius: 14, padding: '4px 20px'}}>{sub}</div> : null}
  </div>
);
/** ящик, на котором сидят */
const Crate: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="7"><rect x="-150" y="-180" width="300" height="180" fill="#b88a55" />{[-120, -60, 0, 60, 120].map((k) => <line key={k} x1={k} y1="-180" x2={k} y2="0" strokeWidth="4" />)}<rect x="-160" y="-196" width="320" height="22" fill="#9a6f3f" /></g>
);
/** экран со ставкой поверх стены телевизоров */
const LionsTV: React.FC<{k?: number}> = ({k = 1}) => {
  const f = useCurrentFrame();
  return (<g opacity={k}>
    <rect x="60" y="300" width="560" height="330" rx="16" fill="#0d1a2e" stroke={O} strokeWidth="10" />
    <rect x="60" y="300" width="560" height="330" rx="16" fill="#ffd23f" opacity={0.06 + 0.05 * Math.sin(f / 4)} />
    <text x="340" y="430" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="96" fill="#fff">LIONS</text>
    <text x="340" y="550" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="96" fill="#ffd23f">−3.5</text>
  </g>);
};

/* ===================================== КАДРЫ ===================================== */
const SHOT: Record<string, React.FC<SP>> = {
  /* ХУК: «WHO ARE YOU?», голубой свет телевизора */
  1: ({d}) => {
    const f = useCurrentFrame(); const tv = 0.2 + 0.08 * Math.sin(f / 3);
    return (<>
      <Camera dur={d} zoom={[1.3, 1.18]} origin="50% 38%">
        <KitchenLate blur={10} /><Lamp x={540} y={800} a={0.3} />
        <R name="dana" {...at('dana', 540, 820, 3100)} emotion="worried" eyes="wide" face="rest" seed={1} tilt={-3} />
        <TVGlow a={tv} />
      </Camera>
      <HookText lines={[<span key="w" style={{color: '#fff'}}>WHO ARE</span>, <span key="y" style={{color: YELLOW}}>YOU?</span>]} top={1180} size={190} />
      <Big text={<><span style={{color: '#c23b3b'}}>$5,372</span> · 2 DAYS</>} from={4} top={270} size={64} bg="#fff" />
    </>);
  },
  /* Рэй выключает телевизор пультом, оборачивается */
  2: ({d}) => {
    const [l] = useLines(2); const f = useCurrentFrame();
    const ray = behind(540, 1500, 1650); const dana = behind(220, 1500, 1650);
    const TV: [number, number] = [900, 980];
    const aim = easeOut(f, 0, 12, 0, 1) - easeOut(f, 34, 46, 0, 1);
    const ra = mixArm([20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'r', TV[0] - 140, TV[1] + 60), Math.max(0, aim));
    const rh = handPt('ray', 'r', ra[0], ra[1]);
    const off = f >= 20; const putDown = f >= 46;
    const shrink = off ? easeOut(f, 20, 28, 1, 0) : 1;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <KitchenLate blur={3} /><Lamp x={540} y={1050} a={0.45} />
      <S><g transform={`translate(${TV[0]},${TV[1]})`} stroke={O} strokeLinejoin="round">
        <rect x="-170" y="-130" width="340" height="230" rx="16" fill="#2a2d33" strokeWidth="9" />
        <rect x="-150" y="-112" width="300" height="194" rx="8" fill="#0b0d12" strokeWidth="5" />
        {!off ? <rect x="-150" y="-112" width="300" height="194" rx="8" fill="#5aa8ff" opacity={0.7 + 0.15 * Math.sin(f / 3)} strokeWidth="0" /> : null}
        {off && shrink > 0.02 ? <rect x={-150} y={-15 - 2 * shrink} width={300 * shrink + 4} height={4 + 30 * shrink} fill="#fff" strokeWidth="0" transform={`translate(${-150 * shrink + 150 - 2},0)`} /> : null}
        <path d="M-40 100 L-60 170 M40 100 L60 170" strokeWidth="10" /><rect x="-120" y="168" width="240" height="18" rx="6" fill="#6a4a33" strokeWidth="6" />
      </g>
      {aim > 0.5 && f < 22 ? <path d={`M${ray.x + 210} ${TV[1] + 40} L${TV[0] - 175} ${TV[1]}`} stroke="#ff5a5a" strokeWidth="5" strokeDasharray="14 12" opacity=".8" /> : null}</S>
      <R name="dana" {...dana} emotion="worried" eyes="open" face="rest" seed={2} tilt={-4} la={[-30, 0.7]} ra={[30, 0.7]} />
      <R name="ray_clean" {...ray} talk={talk(l)} emotion={f > 46 ? 'sad' : 'neutral'} eyes="open" face="rest" seed={3} tilt={f > 46 ? -4 : 2} flip={f >= 46} ra={putDown ? [20, 0.7] : ra} la={[-20, 0.7]}
        hold={!putDown ? REMOTE(rh[0], rh[1], 90) : undefined} front={!putDown ? 'r' : undefined} over={!putDown ? 'r' : undefined} />
      <TableFront y={1500} />
      <S>{putDown ? <g transform="translate(640,1510) rotate(80) scale(3.2)" dangerouslySetInnerHTML={{__html: REMOTE(0, 0)}} /> : null}</S>
      <TVGlow a={off ? 0 : 0.16 + 0.06 * Math.sin(f / 3)} />
    </Camera>
    {f >= 20 && f < 70 ? <div style={{position: 'absolute', left: 740, top: 700, fontFamily: 'Rubik', fontWeight: 900, fontSize: 70, color: '#fff', background: '#c23b3b', border: '6px solid #000', borderRadius: 16, padding: '2px 22px', transform: `rotate(6deg) scale(${easeOut(f, 20, 28, 1.6, 1)})`}}>OFF</div> : null}
    <Words ls={[l]} subsY={1500} /></>);
  },
  /* Дана: «That's not an answer.» */
  3: ({d}) => {
    const [l] = useLines(3);
    return (<><Camera dur={d} zoom={[1.06, 1.14]}>
      <KitchenLate blur={10} /><Lamp x={540} y={800} a={0.3} />
      <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="rest" seed={4} tilt={4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй садится напротив, кладёт на стол блокнот */
  4: ({d}) => {
    const [l] = useLines(4); const f = useCurrentFrame();
    const sit = easeOut(f, 0, 16, 0, 1);
    const ray0 = behind(780, 1500, 1650); const ray = {...ray0, y: ray0.y - 260 + sit * 260};
    const dana = behind(300, 1500, 1650);
    const SPOT: [number, number] = [600, 1520];
    const put = easeOut(f, 14, 28, 0, 1) - easeOut(f, 34, 46, 0, 1);
    const la = mixArm([-20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'l', SPOT[0], SPOT[1] - 20), Math.max(0, put));
    const lh = handPt('ray', 'l', la[0], la[1]); const onTable = f >= 30;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenLate blur={3} /><Lamp x={540} y={1050} a={0.45} />
      <R name="dana" {...dana} emotion="sad" eyes="open" face="rest" seed={5} tilt={-4} la={[-30, 0.7]} ra={[30, 0.7]} />
      <R name="ray_clean" {...ray} talk={talk(l)} emotion="sad" eyes="open" face="smile" seed={6} tilt={-3} la={la} ra={[20, 0.7]}
        hold={!onTable ? `<g transform="translate(${lh[0]},${lh[1]}) rotate(-10)"><rect x="-18" y="-12" width="36" height="24" fill="#fbfaf5" stroke="#262421" stroke-width="1.6"/></g>` : undefined} front={!onTable ? 'l' : undefined} />
      <TableFront y={1500} />
      <S>{onTable ? <PadOnTable x={SPOT[0]} y={SPOT[1]} /> : null}</S>
    </Camera><Words ls={[l]} subsY={1500} /><SeriesTag text="OTHER LIFE · EPISODE 9" from={4} /></>);
  },
  /* вставка: блокнот, математика */
  5: ({d}) => {
    const [l] = useLines(5); const f = useCurrentFrame(); const k = lin(f, 6, d - 20, 0, 1);
    const py = -330 + Math.min(5, Math.floor(k * 6)) * 130; const px = -200 + ((f * 23) % 420);
    return (<><Camera dur={d} zoom={[1, 1.07]}><Desk c="#6a5a48"><MathPad k={k} />
      <g transform={`translate(${540 + px},${960 + py + 30}) rotate(-35)`}><rect x="-12" y="-200" width="24" height="200" rx="6" fill="#2f6db5" stroke={O} strokeWidth="6" /><path d="M-12 0 L0 30 L12 0 Z" fill="#f3d9a8" stroke={O} strokeWidth="5" /></g>
    </Desk></Camera><Words ls={[l]} bubble={{y: 330}} /></>);
  },
  /* Дана: «Our oven fits four.» */
  6: ({d}) => {
    const [l] = useLines(6); const f = useCurrentFrame();
    const p = behind(540, 1500, 2300); const nod = easeOut(f, 0, 14, 0, 1);
    const ra = mixArm([30, 0.7], [-70, 0.9], nod);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <KitchenLate blur={7} /><Lamp x={540} y={900} a={0.35} />
      <R name="dana" {...p} talk={talk(l)} emotion="raised" eyes="half" face="rest" seed={7} tilt={-6} flip la={[-30, 0.7]} ra={ra} />
      <TableFront y={1500} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рози отдаёт Дане ключи от кухни */
  7: ({d}) => {
    const [l] = useLines(7); const f = useCurrentFrame();
    const rosie = behind(760, 1330, 1550); const dana = {x: 300, y: 1960, h: 1600};
    const M: [number, number] = [560, 1250];
    const k1 = easeOut(f, 6, 24, 0, 1); const give = f >= 30;
    const back = easeOut(f, 30, 44, 0, 1);
    const ra = mixArm([20, 0.8], armTo('rosie', rosie.x, rosie.y, rosie.h, 'l', M[0] + 10, M[1]), k1 * (1 - back));
    const rh = handPt('rosie', 'l', ra[0], ra[1]);
    const dk = easeOut(f, 16, 30, 0, 1) - easeOut(f, 40, 56, 0, 1) * 0.6;
    const la = mixArm([6, 1], armTo('dana', dana.x, dana.y, dana.h, 'r', M[0] - 10, M[1] + 10), Math.max(0, dk));
    const lh = handPt('dana', 'r', la[0], la[1]);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><DinerIn sign="CLOSED" /></BG><Night a={0.35} />
      <R name="rosie" {...rosie} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={8} tilt={-3} flip la={ra} ra={[20, 0.8]} over="l"
        hold={!give ? KEYS(rh[0], rh[1]) : undefined} front={!give ? 'l' : undefined} />
      <S><Counter y={1330} x0={420} /></S>
      <R name="dana_coat" {...dana} emotion="worried" eyes="open" face="smile" seed={9} tilt={3} ra={la} over="r" la={[-6, 1]}
        hold={give ? KEYS(lh[0], lh[1]) : undefined} front={give ? 'r' : undefined} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* кухня Рози: две духовки, Митч закатывает рукава */
  8: ({d}) => {
    const [l] = useLines(8); const f = useCurrentFrame();
    const p = {x: 540, y: 1900, h: 1400};
    const roll = f < 26 ? Math.sin(f / 2.2) * 30 : 0;
    const up = easeOut(f, 28, 38, 0, 1);
    const B = pt(p, 180, 330);
    const la = mixArm(armTo('mitch', p.x, p.y, p.h, 'l', B[0] + 60 + roll, B[1]), [140, 0.85], up); const ra = mixArm(armTo('mitch', p.x, p.y, p.h, 'r', B[0] + 120 + roll, B[1] - 20), [-140, 0.85], up);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <DinerKitchen clock="11:40" />
      <S><Oven x={200} y={1430} s={1.15} /><Oven x={880} y={1430} s={1.15} /></S>
      <R name="mitch" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={10} tilt={up * -4} la={la} ra={ra} over />
      <S><SteelTable y={1600} /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Паттерсон у окна с телефоном, палочки в блокноте */
  9: ({d}) => {
    const [l] = useLines(9); const f = useCurrentFrame();
    const p = at('patterson', 540, 860, 2800);
    const ticks = Math.min(14, Math.floor(f / 7));
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><NeighborWall /></BG><Night a={0.3} />
      <R name="patterson" {...p} talk={talk(l)} emotion="angry" eyes="open" face="smile" seed={11} tilt={4}
        ra={[-158, 0.5]} front="r" over="r" hold={hPhone(...handPt('patterson', 'r', -158, 0.5), 0, 1.3)} la={[-6, 1]} />
      <S><path d="M760 760 Q980 1200 860 1500 Q760 1800 980 1920" fill="none" stroke="#2a2d33" strokeWidth="10" /></S>
      <S><g transform="translate(230,1780) rotate(-6)"><rect x="-170" y="-110" width="340" height="220" fill="#fbfaf5" stroke={O} strokeWidth="7" />
        {Array.from({length: ticks}).map((_, i) => <path key={i} d={`M${-130 + (i % 5) * 22 + Math.floor(i / 5) * 120} -50 v70`} stroke="#c23b3b" strokeWidth="7" />)}
      </g></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* монтаж ×4: тесто, духовка, коробки; заказы 0→72 */
  10: ({d}) => {
    const f = useCurrentFrame(); const c1 = 50, c2 = 100;
    const n = Math.round(interpolate(f, [0, 40, 90, 140], [0, 24, 51, 72], {extrapolateRight: 'clamp'}));
    const roll = Math.sin(f / 2.5);
    const dana = behind(540, 1500, 1700); const P: [number, number] = [540 + roll * 60, 1500];
    const dla = armTo('dana', dana.x, dana.y, dana.h, 'l', P[0] - 80, P[1] - 30); const dra = armTo('dana', dana.x, dana.y, dana.h, 'r', P[0] + 80, P[1] - 30);
    const dlh = handPt('dana', 'l', dla[0], dla[1]); const drh = handPt('dana', 'r', dra[0], dra[1]);
    const ray = {x: 620, y: 1900, h: 1450};
    const u2 = ((f - c1) % 25) / 25; const tray = Math.sin(Math.PI * u2);
    const OV: [number, number] = [260, 1000];
    const rla = mixArm([-50, 0.6], armTo('ray', ray.x, ray.y, ray.h, 'l', OV[0] + 60, OV[1] + 40), tray);
    const rra = mixArm([50, 0.6], armTo('ray', ray.x, ray.y, ray.h, 'r', OV[0] + 170, OV[1] + 40), tray);
    const rl = handPt('ray', 'l', rla[0], rla[1]); void rra;
    const mitch = {x: 440, y: 1900, h: 1450}; const st = Math.floor((f - c2) / 10);
    return (<>
      <Seg a={0} b={c1}><Camera dur={c1} zoom={[1, 1.04]}>
        <DinerKitchen clock="12:30" door={false} />
        <R name="dana" {...dana} emotion="happy" eyes="open" face="smile" seed={12} tilt={-4} la={dla} ra={dra} over hold={PIN((dlh[0] + drh[0]) / 2, (dlh[1] + drh[1]) / 2, 0)} front />
        <S><SteelTable y={1500} /><ellipse cx={P[0]} cy={1510} rx="170" ry="28" fill="#f3e2c0" stroke={O} strokeWidth="5" /></S>
      </Camera></Seg>
      <Seg a={c1} b={c2}><Camera dur={c2 - c1} zoom={[1, 1.04]}>
        <DinerKitchen clock="1:15" door={false} />
        <S><Oven x={300} y={1500} s={1.2} open={1} /></S>
        <R name="ray_clean" {...ray} emotion="happy" eyes="open" face="smile" seed={13} tilt={3} flip la={rla} ra={[10, 1]} over
          hold={u2 < 0.5 ? `<g transform="translate(${rl[0]},${rl[1]})"><rect x="-44" y="-4" width="88" height="8" rx="3" fill="#8a8f98" stroke="#262421" stroke-width="1.6"/><circle cx="-24" cy="-8" r="9" fill="#e0a83a" stroke="#262421" stroke-width="1.4"/><circle cx="0" cy="-8" r="9" fill="#e0a83a" stroke="#262421" stroke-width="1.4"/><circle cx="24" cy="-8" r="9" fill="#e0a83a" stroke="#262421" stroke-width="1.4"/></g>` : undefined} front />
      </Camera></Seg>
      <Seg a={c2} b={d}><Camera dur={d - c2} zoom={[1, 1.04]}>
        <DinerKitchen clock="1:50" door={false} />
        <R name="mitch" {...mitch} emotion="happy" eyes="open" face="smile" seed={14} tilt={-3} la={[-40, 0.6]} ra={[40, 0.6]} over
          hold={BOXSTACK(...(((a, b) => [(a[0] + b[0]) / 2, a[1] - 4])(handPt('mitch', 'l', -40, 0.6), handPt('mitch', 'r', 40, 0.6)) as [number, number]), 2)} front />
        <S><SteelTable y={1560} />{Array.from({length: Math.max(0, Math.min(6, st + 1))}).map((_, i) => <g key={i} transform={`translate(${740 + (i % 3) * 100},${1540 - Math.floor(i / 3) * 60}) scale(2.4)`} dangerouslySetInnerHTML={{__html: PIEBOX(0, 0, 1)}} />)}</S>
      </Camera></Seg>
      <FastFwd />
      <Big text={<>ORDERS: {n} / 72</>} top={330} size={70} bg="#fff" color={n >= 72 ? '#1f8f4a' : '#111'} />
    </>);
  },
  /* стол в пирогах, деньги растут, часы 2:40 */
  11: ({d}) => {
    const f = useCurrentFrame(); const v = interpolate(f, [6, 60], [2865, 5385], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <DinerKitchen clock="2:40" />
      <S><Oven x={200} y={1400} s={1.05} /><Oven x={880} y={1400} s={1.05} /></S>
      <S><SteelTable y={1440} />{Array.from({length: 24}).map((_, i) => <Pie key={i} x={80 + (i % 8) * 130} y={1430 + Math.floor(i / 8) * 70} s={0.42} />)}</S>
    </Camera><Money v={v} top={420} /></>);
  },
  /* вторая духовка дымит: 12 пирогов сгорели */
  12: ({d}) => {
    const f = useCurrentFrame(); const smoke = lin(f, 0, 40, 0.3, 1);
    const ray = {x: 620, y: 1900, h: 1500}; const open = easeOut(f, 56, 70, 0, 1);
    const reach = easeOut(f, 44, 58, 0, 1);
    const la = mixArm([-10, 1], armTo('ray', ray.x, ray.y, ray.h, 'l', 360, 1440), reach);
    const v = f < 90 ? 5385 : interpolate(f, [90, 110], [5385, 4965], {extrapolateRight: 'clamp'});
    return (<><Camera dur={d} zoom={[1, 1.05]} shake={f > 70 && f < 80 ? 5 : 0}>
      <DinerKitchen clock="2:58" />
      <S><Oven x={280} y={1560} s={1.2} open={open} smoke={smoke} burnt glow={false} /></S>
      <R name="ray_clean" {...ray} emotion="worried" eyes="wide" face={f > 66 ? 'shock' : 'rest'} seed={15} tilt={4} flip la={la} over="l" ra={[10, 1]} />
      <AbsoluteFill style={{background: '#000', opacity: smoke * 0.15}} />
    </Camera><Money v={v} top={420} color={f >= 90 ? '#c23b3b' : '#1f8f4a'} sub={f >= 90 ? '12 PIES BURNED · −$420' : undefined} /></>);
  },
  /* 3 часа ночи: Рэй один на ящике */
  13: ({d}) => {
    const [l] = useLines(13); const f = useCurrentFrame();
    const p = behind(560, 1660, 1300);
    const la = armTo('ray', p.x, p.y, p.h, 'l', 520, 1560); const ra = armTo('ray', p.x, p.y, p.h, 'r', 640, 1560);
    return (<><Camera dur={d} zoom={[1, 1.1]} origin="50% 55%">
      <DinerKitchen clock="3:00" />
      <R name="ray_clean" {...p} emotion="sad" eyes="half" face="rest" seed={16} tilt={-8} la={la} ra={ra} over />
      <S><Crate x={560} y={1920} s={1.4} /><g transform="translate(580,1560) rotate(-4)"><PadOnTable x={0} y={0} s={1.5} text="SHORT: $407" /></g></S>
      {f % 80 < 50 ? <Steam x={260} y={1100} t={(f % 80) / 50} /> : null}
    </Camera><Words ls={[l]} bubble={{y: 420}} /></>);
  },
  /* телефон: ставка, палец дрожит над BET NOW */
  14: ({d}) => {
    const f = useCurrentFrame(); const k = easeOut(f, 10, 90, 0, 1);
    const shake = Math.sin(f * 1.7) * 6 * k;
    return (<Camera dur={d} zoom={[1, 1.12]} origin="50% 55%">
      <Desk c="#2a2d33"><PhoneBet tap={k > 0.95 ? 1 : 0} />
        <g transform={`translate(${620 + shake},${1500 - k * 480}) rotate(-20)`}><path d="M-60 300 L-50 0 Q-46 -40 0 -40 Q46 -40 50 0 L60 300 Z" fill="#efc4a0" stroke={O} strokeWidth="8" /><ellipse cx="0" cy="-20" rx="22" ry="14" fill="#f6dcc6" stroke={O} strokeWidth="4" /></g>
      </Desk>
      <AbsoluteFill style={{background: '#ffd23f', opacity: 0.05 + 0.04 * Math.sin(f / 3), mixBlendMode: 'screen'}} />
    </Camera>);
  },
  /* крупно глаза: взгляд Гранта */
  15: ({d}) => {
    const [l] = useLines(15); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.6, 1.8]} origin="50% 33%">
      <DinerKitchen clock="3:01" />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} emotion={f > 30 ? 'angry' : 'worried'} eyes={f > 30 ? 'half' : 'wide'} face="rest" seed={17} tilt={-2} />
      <AbsoluteFill style={{background: '#ffd23f', opacity: 0.08, mixBlendMode: 'screen'}} />
    </Camera><Words ls={[l]} bubble={{y: 1500}} /></>);
  },
  /* Дана в дверях, руки в муке */
  16: ({d}) => {
    const [l] = useLines(16);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <DinerKitchen clock="3:01" />
      <S><rect x="160" y="500" width="760" height="1420" fill="#3a3f48" stroke={O} strokeWidth="12" /></S>
      <R name="dana" x={540} y={1990} h={1750} talk={talk(l)} emotion="worried" eyes="open" face="rest" seed={18} tilt={5} la={[-30, 0.75]} ra={[30, 0.75]}
        hold={'<g fill="#fff" opacity=".85">' + [[-1, 0], [1, 0]].map(([s]) => { const h = handPt('dana', s < 0 ? 'l' : 'r', s * 30, 0.75); return `<circle cx="${h[0]}" cy="${h[1]}" r="11"/>`; }).join('') + '</g>'} front />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* DELETE → «Nothing. Not anymore.» */
  17: ({d}) => {
    const [l] = useLines(17); const f = useCurrentFrame(); const c = 54;
    const del = lin(f, 10, 44, 0, 1);
    const p = {x: 540, y: 2060, h: 1850};
    const pocket = easeOut(f, c + 30, c + 50, 0, 1);
    const ra = mixArm([-50, 0.6], [10, 1], pocket); const rh = handPt('ray', 'r', ra[0], ra[1]);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.08, 1.12]}><Desk c="#2a2d33"><PhoneBet del={f < 18 ? 0 : del >= 1 ? 1 : 0.5} /></Desk></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <DinerKitchen clock="3:02" />
        <R name="ray_clean" {...p} talk={talk(sh(l, c))} emotion="neutral" eyes="open" face="smile" seed={19} tilt={-3} ra={ra} over="r" la={[-8, 1]}
          hold={pocket < 0.9 ? PHONE9(rh[0], rh[1], 0, false) : undefined} front={pocket < 0.9 ? 'r' : undefined} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* Митч кладёт рядом конверт MITCH 25% */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame();
    const ray = behind(330, 1680, 1300);
    const w = walkAt(f, 0, 30, 1200, 780, 1500);
    const mitch = {x: w.x, y: 1900, h: 1500};
    const SPOT: [number, number] = [560, 1620];
    const put = easeOut(f, 30, 46, 0, 1) - easeOut(f, 54, 64, 0, 1);
    const la = mixArm([-8, 1], armTo('mitch', mitch.x, mitch.y, mitch.h, 'l', SPOT[0], SPOT[1] - 10), Math.max(0, put));
    const lh = handPt('mitch', 'l', la[0], la[1]); const onCrate = f >= 50;
    const palm = easeOut(f, 70, 82, 0, 1);
    const ra: [number, number] = [8 + palm * 0, 1];
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <DinerKitchen clock="3:05" />
      <R name="ray_clean" {...ray} emotion={f > 60 ? 'raised' : 'sad'} eyes="open" face={f > 64 ? 'shock' : 'rest'} seed={20} tilt={4} la={[-30, 0.7]} ra={[30, 0.7]} over />
      <S><Crate x={420} y={1940} s={1.5} />{onCrate ? <g transform={`translate(${SPOT[0]},${SPOT[1]}) scale(3)`} dangerouslySetInnerHTML={{__html: MITCH_ENV(0, 0, -6)}} /> : null}</S>
      <R name="mitch" {...mitch} walk={w.walk} flip talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={21} tilt={-3} la={la} ra={ra} over
        hold={!onCrate ? MITCH_ENV(lh[0], lh[1], 0) : undefined} front={!onCrate ? 'l' : undefined} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* $5,372 / $5,372 — кулачки */
  19: ({d}) => {
    const f = useCurrentFrame(); const k = easeOut(f, 6, 18, 0, 1); const hit = f >= 18;
    const back = hit ? easeOut(f, 18, 26, 0, 1) * 40 : 0;
    const Fist: React.FC<{x: number; skin: string; sleeve: string; mirror?: boolean}> = ({x, skin, sleeve, mirror}) => (
      <g transform={`translate(${x},1000) scale(${mirror ? -1 : 1},1)`} stroke={O} strokeWidth="9" strokeLinejoin="round">
        <path d="M-700 -90 L-150 -110 L-150 110 L-700 130 Z" fill={sleeve} />
        <rect x="-170" y="-130" width="200" height="250" rx="70" fill={skin} />
        {[-80, -20, 40].map((y) => <path key={y} d={`M20 ${y} q30 25 0 50`} fill="none" strokeWidth="6" />)}
        <path d="M-120 -130 q60 -20 100 30" fill="none" strokeWidth="6" />
      </g>
    );
    return (<><Camera dur={d} zoom={[1, 1.06]} shake={f >= 18 && f < 24 ? 8 : 0}>
      <DinerKitchen clock="3:06" blur={8} />
      <S>
        <Fist x={540 - 30 - (1 - k) * 420 - back} skin="#e9b48a" sleeve="#f3f0e6" />
        <Fist x={540 + 30 + (1 - k) * 420 + back} skin="#e0a27a" sleeve="#b8322e" mirror />
        {hit && f < 40 ? <g transform="translate(540,1000)">{Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2; const r1 = 150 + (f - 18) * 6; return <path key={i} d={`M${Math.cos(a) * r1} ${Math.sin(a) * r1} L${Math.cos(a) * (r1 + 70)} ${Math.sin(a) * (r1 + 70)}`} stroke={YELLOW} strokeWidth="14" strokeLinecap="round" />; })}</g> : null}
      </S>
    </Camera>
    <Big text={<>RAY + MITCH</>} from={2} top={1400} size={60} bg="#fff" />
    <Money v={5372} top={420} sub="✓ EVERY CENT" /></>);
  },
  /* ПАУЗА: Рэй выходит к зрителю — «посмотрите эпизоды 1–8» */
  '19p': ({d}) => {
    const [l] = useLines('19p'); const f = useCurrentFrame();
    const Bump = SHOT['19'];
    const w = walkAt(f, 14, 40, 1250, 560, 1500);
    const ray = {x: f < 40 ? w.x : 560, y: 2350, h: 1500};
    const lw = l ? l.to - l.from : 200; const L0 = l ? l.from : 42;
    const gridAt = L0 + Math.round(lw * 0.18); const chanAt = L0 + Math.round(lw * 0.52); const waitAt = L0 + Math.round(lw * 0.82);
    const point = f >= chanAt && f < waitAt ? easeOut(f, chanAt, chanAt + 10, 0, 1) : 0;
    const cross = f >= waitAt ? easeOut(f, waitAt, waitAt + 10, 0, 1) : 0;
    const la = cross > 0 ? mixArm([-8, 1], [-70, 0.45], cross) : mixArm([-8, 1], [40, 0.95], point);
    const ra = cross > 0 ? mixArm([8, 1], [70, 0.45], cross) : ([8, 1] as [number, number]);
    const play = f >= d - 22;
    const EPS = ['01', '02', '03a', '04a', '05a', '06a', '07', '08'];
    return (<>
      <AbsoluteFill style={{filter: `grayscale(${f < 6 ? f / 6 : 1}) blur(${f < 14 ? 0 : 6}px) brightness(.7)`}}>
        <Freeze frame={40}><Bump d={78} /></Freeze>
      </AbsoluteFill>
      {f < 40 ? <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: 'Rubik', fontWeight: 900, fontSize: 150, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', transform: `scale(${easeOut(f, 0, 8, 1.6, 1)})`}}>⏸ PAUSED</div> : null}
      {f >= 14 ? <R name="ray_clean" {...ray} walk={f < 40 ? w.walk : undefined} flip={f < 40} talk={talk(l)} emotion={cross > 0 ? 'raised' : 'happy'} eyes="open" face="smile" seed={60} tilt={cross > 0 ? -4 : Math.sin(f / 18) * 2} la={la} ra={ra} over={cross > 0} /> : null}
      {EPS.map((e, i) => {
        const at0 = gridAt + i * 4; if (f < at0) return null;
        const s = easeOut(f, at0, at0 + 8, 0.2, 1); const x = 110 + (i % 4) * 220; const y = 250 + Math.floor(i / 4) * 390;
        return (<div key={e} style={{position: 'absolute', left: x, top: y, width: 200, height: 356, transform: `scale(${s}) rotate(${(i % 2 ? 2 : -2)}deg)`, border: '6px solid #000', borderRadius: 14, overflow: 'hidden', boxShadow: '0 8px 0 rgba(0,0,0,.45)', background: '#000'}}>
          <Img src={staticFile(`olthumbs/ep${e}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, background: YELLOW, color: '#111', fontFamily: 'Rubik', fontWeight: 900, fontSize: 34, textAlign: 'center', borderTop: '5px solid #000'}}>EP {i + 1}</div>
        </div>);
      })}
      {f >= chanAt ? <div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 54, color: '#fff', background: '#c23b3b', border: '6px solid #000', borderRadius: 18, padding: '6px 26px', transform: `rotate(-2deg) scale(${easeOut(f, chanAt, chanAt + 8, 1.5, 1)})`}}>ALL 8 EPISODES ON THE CHANNEL ⬇</div></div> : null}
      {play ? <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 160, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', transform: `scale(${easeOut(f, d - 22, d - 14, 1.8, 1)})`}}>▶ PLAY</div></AbsoluteFill> : null}
      {play ? <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [d - 6, d], [0, 0.8], {extrapolateLeft: 'clamp'})}} /> : null}
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* утро 24 декабря: конверт в куртку, поцелуй спящей Дане */
  20: ({d}) => {
    const f = useCurrentFrame(); const c = 52;
    const slide = easeOut(f, 10, 36, 0, 1);
    const dana = behind(330, 1500, 1500); const ray = {x: 840, y: 1990, h: 1700};
    const lean = easeOut(f, c + 10, c + 30, 0, 1);
    const kiss = f > c + 32;
    const zz = (f % 40) / 40;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}><Desk c="#6e5236">
        <rect x="200" y="300" width="680" height="1300" rx="40" fill="#5e4632" stroke={O} strokeWidth="10" />
        <rect x="300" y="760" width="480" height="520" rx="20" fill="#3e2e22" stroke={O} strokeWidth="8" />
        <g transform={`translate(540,${520 + slide * 520})`}><g dangerouslySetInnerHTML={{__html: FAT_ENV(0, 0, 0, 9)}} /></g>
        <rect x="290" y="1010" width="500" height="290" rx="16" fill="#5e4632" stroke={O} strokeWidth="8" />
        <text x="540" y="1180" textAnchor="middle" fontFamily="PatrickHand" fontSize="60" fill="#d9c7a0">inside pocket</text>
      </Desk></Camera>
      <Big text={<>$5,372</>} from={4} top={300} size={90} bg="#fff" color="#1f8f4a" />
      </Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <KitchenMorning digit="24" blur={2} />
        <R name="dana" {...dana} emotion="neutral" eyes="closed" face="rest" seed={24} tilt={16} la={[-30, 0.7]} ra={[30, 0.7]} />
        <R name="ray_clean_coat" x={ray.x - lean * 70} y={ray.y + lean * 90} h={ray.h} emotion="happy" eyes={lean > 0.6 ? 'closed' : 'open'} face="smile" seed={25} tilt={lean * 16} flip la={[-8, 1]} ra={[8, 1]} />
        <TableFront y={1500} />
        <S>
          <g opacity={1 - zz} transform={`translate(${300 - zz * 40},${780 - zz * 120})`}><text fontFamily="Rubik" fontWeight="900" fontSize={50 + zz * 30} fill="#fff" stroke={O} strokeWidth="4">z</text></g>
          {kiss ? <g transform={`translate(520,${700 - (f - c - 32) * 3}) scale(${easeOut(f, c + 32, c + 40, 0.3, 1.2)})`}><path d="M0 30 C-60 -20 -30 -60 0 -30 C30 -60 60 -20 0 30 Z" fill="#e2405a" stroke={O} strokeWidth="5" /></g> : null}
        </S>
      </Camera>
      <Big text={<>DEC 24 · 11:20</>} from={4} top={300} size={64} bg="#fff" color="#c23b3b" />
      </Seg>
    </>);
  },
  /* Лили у окна смотрит, как уезжает пикап */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame();
    const px = lin(f, 10, d - 10, 1060, 560);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={1}><LilyRoom /></BG>
      <Clip c="inset(320px 120px 1200px 640px)"><AbsoluteFill style={{background: '#cfd9e6'}} />
        <svg width="1080" height="1920" style={{position: 'absolute'}}><rect x="600" y="620" width="480" height="120" fill="#e8eef4" /><PickupSide x={px} y={700} s={0.3} glass={1} lights={false} /></svg></Clip>
      <S><rect x="794" y="320" width="12" height="400" fill="#5e4a3a" /></S>
      <R name="lily_pj" x={740} y={1900} h={1250} talk={talk(l)} emotion="worried" eyes="open" face="frown" seed={26} tilt={-4} flip la={[-30, 0.75]} ra={[30, 0.75]} over />
    </Camera><Words ls={[l]} bubble={{y: 330}} /></>);
  },
  /* Лили в куртке: конверт и коробок в карман, уходит */
  22: ({d}) => {
    const f = useCurrentFrame(); const c = 54;
    const p0 = {x: 500, y: 1900, h: 1050};
    const POCKET = pt(p0, 235, 405);
    const k = easeOut(f, c + 4, c + 16, 0, 1) - easeOut(f, c + 22, c + 32, 0, 1);
    const ra = mixArm([20, 0.8], armTo('lily', p0.x, p0.y, p0.h, 'r', POCKET[0], POCKET[1]), Math.max(0, k));
    const rh = handPt('lily', 'r', ra[0], ra[1]);
    const w = walkAt(f, c + 34, d - 6, 500, 1250, 1050);
    const walking = f >= c + 34;
    const p = walking ? {x: w.x, y: 1900, h: 1050} : p0;
    const lab = (txt: string, x: number, y: number, from: number) => f >= from ? <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Rubik', fontWeight: 900, fontSize: 46, color: '#111', background: '#fff', border: '5px solid #000', borderRadius: 14, padding: '4px 16px', transform: `rotate(-3deg) scale(${easeOut(f, from, from + 8, 1.4, 1)})`}}>{txt}</div> : null;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.05]}><Desk c="#8a7462">
        <LilyEnvelope x={330} y={820} s={1.0} rot={-6} />
        <MatchboxBig x={760} y={1180} s={0.8} rot={8} />
      </Desk>
      {lab('$11.40 FROM HER PIGGY BANK', 120, 470, 4)}
      {lab("LUCKY'S ADDRESS → DADDY", 330, 1480, 16)}
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.04]}>
        <BG blur={2}><HallHook coat={false} /></BG>
        <S><rect x="860" y="560" width="220" height="860" fill="#6a4a33" stroke={O} strokeWidth="9" /><circle cx="890" cy="1000" r="14" fill="#c9a04a" stroke={O} strokeWidth="4" /></S>
        <R name="lily" {...p} walk={walking ? w.walk : undefined} emotion="angry" eyes="open" face="grit" seed={27} tilt={-3} ra={walking ? [20, 0.8] : ra} la={[-20, 0.8]}
          hold={!walking && f < c + 22 ? `<g transform="translate(${rh[0]},${rh[1]}) rotate(-8)"><rect x="-14" y="-9" width="28" height="18" fill="#f6eedd" stroke="#262421" stroke-width="1.4"/></g>` + MATCHBOX(rh[0] + 6, rh[1] - 10, 10, 0.9) : undefined} front={!walking ? 'r' : undefined} />
      </Camera></Seg>
    </>);
  },
  /* остановка: Лили показывает водителю коробок, двери закрываются */
  23: ({d}) => {
    const f = useCurrentFrame();
    const bx = interpolate(f, [0, 24], [1600, 620], {extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
    const doorX = bx; const lily = {x: f < 80 ? 420 : walkAt(f, 80, 100, 420, doorX, 700).x, y: 1880, h: 700};
    const showUp = easeOut(f, 34, 46, 0, 1) - easeOut(f, 66, 76, 0, 1);
    const ra = mixArm([20, 0.8], [-130, 0.8], Math.max(0, showUp)); const rh = handPt('lily', 'r', ra[0], ra[1]);
    const gone = f > 100; const door = f < 104 ? 1 : 1 - easeOut(f, 104, 116, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <BG><DayStop /></BG>
      <S><BusDoor x={doorX} y={1880} s={0.95} open={door} /></S>
      {!gone ? <R name="lily" {...lily} walk={f >= 80 ? walkAt(f, 80, 100, 420, doorX, 700).walk : undefined} emotion="worried" eyes="open" face="rest" seed={28} flip={f >= 80} ra={ra} over="r" la={[-20, 0.8]}
        hold={showUp > 0.1 ? MATCHBOX(rh[0], rh[1], 0, 1.4) : undefined} front={showUp > 0.1 ? 'r' : undefined} /> : null}
      <Flurry a={0.3} />
    </Camera>);
  },
  /* Lucky's: Рэй кладёт конверт, Винс считает машинкой */
  24: ({d}) => {
    const f = useCurrentFrame();
    const ray = behind(270, 1390, 1500); const vince = behind(820, 1390, 1500);
    const SPOT: [number, number] = [470, 1440];
    const put = easeOut(f, 4, 18, 0, 1) - easeOut(f, 24, 34, 0, 1);
    const ra = mixArm([20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'r', SPOT[0], SPOT[1] - 10), Math.max(0, put));
    const rh = handPt('ray', 'r', ra[0], ra[1]); const onTable = f >= 20;
    const n = f < 40 ? 0 : Math.round(lin(f, 40, d, 0, 4100));
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><BackRoom /></BG>
      <S><HangLamp x={540} y={120} /></S>
      <R name="vince" {...vince} emotion="neutral" eyes="half" face="rest" seed={29} tilt={4} la={[-30, 0.6]} ra={[30, 0.6]} over />
      <R name="ray_clean_coat" {...ray} emotion="neutral" eyes="open" face="rest" seed={30} tilt={-3} ra={ra} over={put > 0.1 ? 'r' : undefined} la={[-20, 0.7]}
        hold={!onTable ? FAT_ENV(rh[0], rh[1], 0, 1.2) : undefined} front={!onTable ? 'r' : undefined} />
      <S><CardTable y={1390} cash={false} />{onTable && f < 40 ? <g transform={`translate(${SPOT[0]},${SPOT[1]}) scale(3)`} dangerouslySetInnerHTML={{__html: FAT_ENV(0, 0)}} /> : null}
        {f >= 40 ? <CashCounter x={680} y={1460} s={1.1} n={n} run /> : null}</S>
    </Camera>);
  },
  /* машинка стоп: 5,372 — Винс поднимает брови */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame();
    const n = Math.round(lin(f, 0, 14, 4100, 5372));
    const p = behind(540, 1500, 2300);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <BG blur={6}><BackRoom /></BG>
      <R name="vince" {...p} talk={talk(l)} emotion={f > 16 ? 'raised' : 'neutral'} eyes="half" face="smile" seed={31} tilt={-4} la={[-30, 0.6]} ra={[30, 0.6]} over />
      <S><CardTable y={1500} cash /><CashCounter x={540} y={1580} s={1.4} n={n} run={f < 14} /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Let it ride» — Винс кивает на экран LIONS −3.5 */
  26: ({d}) => {
    const [l] = useLines(26); const f = useCurrentFrame();
    const p = behind(700, 1500, 2000); const point = easeOut(f, 10, 24, 0, 1);
    const ra = mixArm([30, 0.6], [-130, 0.85], point);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={3}><BackRoom /></BG>
      <S><LionsTV k={easeOut(f, 0, 10, 0, 1)} /></S>
      <R name="vince" {...p} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={32} tilt={-6} ra={ra} over="r" la={[-30, 0.6]} />
      <S><CardTable y={1500} cash /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй кладёт рисунок MY FAMILY поверх денег: «I'm already all in.» */
  27: ({d}) => {
    const [l] = useLines(27); const f = useCurrentFrame();
    const ray = behind(380, 1390, 1650);
    const stand = easeOut(f, 0, 14, 0, 1); const p = {...ray, y: ray.y - stand * 160};
    const SPOT: [number, number] = [650, 1440];
    const put = easeOut(f, 18, 34, 0, 1) - easeOut(f, 40, 52, 0, 1);
    const ra = mixArm([20, 0.7], armTo('ray', p.x, p.y, p.h, 'r', SPOT[0], SPOT[1] - 20), Math.max(0, put));
    const rh = handPt('ray', 'r', ra[0], ra[1]); const onTable = f >= 36;
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="45% 45%">
      <BG blur={4}><BackRoom /></BG>
      <S><HangLamp x={540} y={120} /></S>
      <R name="ray_clean_coat" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={33} tilt={-2} ra={ra} over={put > 0.1 ? 'r' : undefined} la={[-8, 1]}
        hold={!onTable ? DRAWING(rh[0], rh[1], 0) : undefined} front={!onTable ? 'r' : undefined} />
      <S><CardTable y={1390} cash />{onTable ? <g transform={`translate(${SPOT[0]},${SPOT[1]}) rotate(-6) scale(4)`} dangerouslySetInnerHTML={{__html: DRAWING(0, 0)}} /> : null}</S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Винс рвёт расписку */
  28: ({d}) => {
    const [l] = useLines(28); const f = useCurrentFrame();
    const p = behind(540, 1500, 2300); const rip = easeOut(f, 30, 50, 0, 1);
    const I: [number, number] = [540, 1180];
    const la = armTo('vince', p.x, p.y, p.h, 'l', I[0] - 150 - rip * 90, I[1] + rip * 30);
    const ra = armTo('vince', p.x, p.y, p.h, 'r', I[0] + 150 + rip * 90, I[1] + rip * 30);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <BG blur={6}><BackRoom /></BG>
      <R name="vince" {...p} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={34} tilt={rip * 4} la={la} ra={ra} over />
      <S><IOU x={I[0]} y={I[1]} s={1.1} rip={rip} /></S>
      <S><CardTable y={1500} cash /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй выходит из Lucky's свободным */
  29: ({d}) => {
    const f = useCurrentFrame();
    const w = walkAt(f, 0, 40, 760, 560, 900);
    const breath = ((f - 46) % 60) / 40;
    return (<><Camera dur={d} zoom={[1.2, 1.3]} origin="55% 70%">
      <BG><LuckysOut /></BG>
      <R name="ray_clean_coat" x={w.x} y={1700} h={900} walk={w.walk} emotion="happy" eyes={f > 50 ? 'closed' : 'open'} face="smile" seed={35} tilt={f > 50 ? -6 : 0} la={[-8, 1]} ra={[8, 1]} />
      {f > 46 && breath >= 0 && breath <= 1 ? <Steam x={w.x + 20} y={1700 - 720} t={breath} /> : null}
      <Flurry a={0.4} />
    </Camera><Big text={<>$0 · DEBT FREE</>} from={20} top={720} size={84} bg="#fff" color="#1f8f4a" /></>);
  },
  /* сплит: Дана звонит — Лили пропала */
  30: ({d}) => {
    const [l] = useLines(30); const f = useCurrentFrame();
    const ray = {x: 540, y: 1700, h: 1600};
    const dana = {x: 560, y: 2290, h: 1400};
    return (<><Camera dur={d} zoom={[1, 1.03]}>
      <Clip c="inset(0px 0px 960px 0px)">
        <BG blur={6}><LuckysOut /></BG>
        <R name="ray_clean_coat" {...ray} emotion={f > 70 ? 'worried' : 'happy'} eyes={f > 70 ? 'wide' : 'open'} face={f > 100 ? 'shock' : 'smile'} seed={36}
          ra={[-158, 0.5]} front="r" over="r" hold={hPhone(...handPt('ray', 'r', -158, 0.5), 0, 1.2)} la={[-8, 1]} />
      </Clip>
      <Clip c="inset(960px 0px 0px 0px)">
        <BG blur={4}><LilyRoom /></BG>
        <R name="dana" {...dana} talk={talk(l)} emotion="worried" eyes="wide" face="rest" seed={37} tilt={5}
          ra={[-158, 0.5]} front over hold={hPhone(...handPt('dana', 'r', -158, 0.5), 0, 1.2)} la={[-40, 0.6]} />
        <S><Piggy x={250} y={1840} s={0.8} broken={1} /></S>
      </Clip>
      <S><rect x="0" y="952" width="1080" height="16" fill="#111" /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* переулок: следы и конверт FOR DADDY'S DEBT — «Lily?!» */
  31: ({d}) => {
    const [l] = useLines(31); const f = useCurrentFrame(); const c = 40;
    const turn = easeOut(f, 6, 20, 0, 1);
    const w = walkAt(f, c + 20, c + 50, 1250, 800, 1500, 0.7);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.1, 1.25]} origin="50% 38%">
        <BG blur={8}><LuckysOut /></BG>
        <R name="ray_clean_coat" {...at('ray', 540 + turn * 40, 860, 3000)} emotion="worried" eyes="wide" face="rest" seed={38} tilt={-4 + turn * 8} flip={turn > 0.5} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]} origin="45% 80%">
        <BG><LuckysAlley steps={lin(f, c, c + 20, 0, 1)} /></BG>
        {f > c + 20 ? <R name="ray_clean_coat" x={w.x} y={1920} h={1500} walk={w.walk} flip talk={talk(l)} emotion="worried" eyes="wide" face="shock" seed={39} tilt={-6} la={[-30, 0.8]} ra={[-60, 0.7]} over /> : null}
        <Flurry a={0.45} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1320} />
      <Big text={<>CONCERT · 6 PM</>} from={c + 70} top={300} size={80} bg="#c23b3b" color="#fff" />
    </>);
  },
  end: ({d}) => {
    const f = useCurrentFrame(); const click = 96;
    const sub = f >= click; const s = easeOut(f, 30, 40, 0, 1);
    const cur = interpolate(f, [60, click - 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (<TitleCard d={d} label="EPISODE 9">
      <NextTag text="EPISODE 10 — THE FINALE ▶" />
      <div style={{position: 'relative', marginTop: 50, transform: `scale(${s * (f >= click && f < click + 6 ? 0.92 : 1)})`}}>
        <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 70, color: '#fff', background: sub ? '#555' : '#e8262b', border: '7px solid #000', borderRadius: 60, padding: '14px 50px', boxShadow: '0 8px 0 rgba(0,0,0,.5)'}}>{sub ? 'SUBSCRIBED ✓ 🔔' : 'SUBSCRIBE'}</div>
        {f > 56 && f < click + 24 ? <svg width="90" height="110" style={{position: 'absolute', left: 300 + (1 - cur) * 300, top: 60 + (1 - cur) * 260}}><path d="M10 6 L10 84 L30 66 L44 100 L58 94 L44 60 L72 60 Z" fill="#fff" stroke="#000" strokeWidth="6" strokeLinejoin="round" /></svg> : null}
      </div>
      {f >= 60 ? <div style={{marginTop: 40, fontFamily: 'Rubik', fontWeight: 900, fontSize: 52, color: '#111', background: '#fff', border: '6px solid #000', borderRadius: 16, padding: '6px 26px', transform: `rotate(-2deg) scale(${easeOut(f, 60, 68, 1.5, 1)})`}}>NEW SERIES COMING ✨</div> : null}
    </TitleCard>);
  },
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX: Record<string, Cue[]> = {
  1: [[0, 'hit', 0.9], [0, 'hum', 0.3]], 2: [[0, 'hum', 0.25], [20, 'click', 0.8], [21, 'buzz', 0.3], [52, 'clink', 0.3]], 3: [[0, 'tick', 0.25]], 4: [[0, 'creak', 0.35], [30, 'paper', 0.4]],
  5: [[0, 'paper', 0.5], [120, 'paper', 0.4]], 6: [[0, 'tick', 0.25]], 7: [[10, 'keys', 0.6], [34, 'keys', 0.5]], 8: [[0, 'hum', 0.25], [30, 'pop', 0.4]],
  9: [[0, 'ring', 0.35]], 10: [[0, 'whoosh', 0.4], [40, 'beep', 0.4], [90, 'beep', 0.4], [140, 'beep', 0.5]], 11: [[0, 'hum', 0.2], [30, 'jackpot', 0.35]],
  12: [[0, 'buzzer', 0.4], [20, 'buzzer', 0.4], [56, 'creak', 0.5], [66, 'hit', 0.6], [90, 'crash', 0.3]], 13: [[0, 'tick', 0.35], [0, 'hum', 0.2]],
  14: [[0, 'buzz', 0.5], [8, 'heart', 0.5], [60, 'heart', 0.5]], 15: [[0, 'heart', 0.45]], 16: [[0, 'creak', 0.3]], 17: [[44, 'whoosh', 0.6]],
  18: [[56, 'paper', 0.5]], 19: [[18, 'hit', 0.8], [20, 'jackpot', 0.45]], 20: [[10, 'paper', 0.5], [52, 'tick', 0.4], [84, 'pop', 0.3]], 21: [[20, 'engine', 0.35]],
  22: [[4, 'paper', 0.4], [16, 'pop', 0.3], [66, 'paper', 0.3], [110, 'slam', 0.4]], 23: [[0, 'engine', 0.4], [26, 'water', 0.25], [104, 'shutter', 0.4]],
  24: [[16, 'paper', 0.5], [40, 'forklift', 0.12], [40, 'buzz', 0.2]], 25: [[14, 'beep', 0.6]], 26: [[0, 'hum', 0.25], [0, 'roar', 0.12]],
  27: [[36, 'paper', 0.5]], 28: [[34, 'paper', 0.8], [40, 'paper', 0.6]], 29: [[0, 'wind', 0.3], [20, 'jackpot', 0.4]], 30: [[0, 'ring', 0.5]],
  31: [[0, 'hit', 0.5], [40, 'wind', 0.35], [110, 'hit', 0.8]], '19p': [[0, 'hit', 0.6], [0, 'whoosh', 0.4], [250, 'pop', 0.6], [266, 'whoosh', 0.4]],
  end: [[0, 'hit', 0.9], [22, 'pop', 0.6], [96, 'click', 0.8], [100, 'ring', 0.3]],
};

const NIGHT = ['19p', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];
export const Ep09: React.FC = () => {
  const data = DATA;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const m0 = fromOf('5'); const tense = fromOf('12'); const warm = fromOf('18'); const morning = fromOf('20'); const pay = fromOf('24'); const free = fromOf('29'); const cliff = fromOf('30'); const stop = fromOf('31'); const endFrom = fromOf('end');
  const theme = (a: number, b: number, v: number) => (
    <Sequence from={a} durationInFrames={b - a}>
      <Audio src={staticFile('music/theme.wav')} loop volume={(f) => (speaking(f + a) ? v * 0.45 : v) * interpolate(f, [0, 30, b - a - 20, b - a], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </Sequence>
  );
  const drone = (a: number, b: number, v: number) => <Sequence from={a} durationInFrames={b - a}><Audio src={staticFile('sfx/drone.wav')} volume={v} loop /></Sequence>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {data.shots.map((s) => {
        const C = SHOT[String(s.shot)];
        return C ? (
          <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
            <C d={s.frames} />
            {String(s.shot) !== 'end' ? <Grade vignette={NIGHT.includes(String(s.shot)) ? 0.55 : 0.4} /> : null}
            {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
              <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
            ))}
          </Sequence>
        ) : null;
      })}
      {data.lines.filter((l) => !l.missing).map((l) => (
        <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep09/lines/${l.line}.wav`)} volume={l.line === '30_dana' ? 0.85 : 1} /></Sequence>
      ))}
      {drone(0, m0, 0.28)}
      {theme(m0, tense + 10, 0.18)}
      {drone(tense, warm, 0.32)}
      {theme(warm, morning + 10, 0.16)}
      {drone(morning, pay, 0.22)}
      {drone(pay, free, 0.28)}
      {theme(free, cliff + 10, 0.2)}
      {drone(cliff, stop, 0.22)}
      {drone(stop, endFrom, 0.34)}
      <Sequence from={endFrom} durationInFrames={T - endFrom}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.2 * interpolate(f, [0, 10, T - endFrom - 20, T - endFrom], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
    </AbsoluteFill>
  );
};
