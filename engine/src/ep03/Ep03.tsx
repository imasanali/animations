import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Freeze, spring} from 'remotion';
import dataA from '../data/ep03a.json';
import dataB from '../data/ep03b.json';
import './coat';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen} from '../ep01/sets';
import {RoadFront, ConvertibleFront, BigHand} from '../ep01/props';
import {Thought, Subs, SfxWord, Flash, Fade, TitleCard, EndCard} from '../ep01/overlays';
import {S, Night, Warehouse, CarlOffice, Lockers, Sepia, VestOn} from '../ep02/sets';
import {svgStr, handPt, hBunny, hBottle, hPhone, Hallway, PickupSide, pickupWin, VanSide, WIN, NeighborWindowFrame} from '../ep02/props2';
import {Seg, Clip, Badge, CrashMini} from '../ep02/Ep02';
import {StreetDay, BuriedCar, Shoveler, SnowFront, Flurry, ShovelProp, hShovel, SnowToss, NoteBig, CarlDeskTop, GrantStage, PlanSheet, Flyer, hFlyer, hBills,
  Envelope, Cocoa, PhoneOrders, PorchBack, PorchDoor, DOORGAP, NightYard, FrostWindow, Goon, PhoneText} from './props3';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const PARTS: Record<'a' | 'b', {data: Data; pub: string}> = {
  a: {data: dataA as unknown as Data, pub: 'ep03a'},
  b: {data: dataB as unknown as Data, pub: 'ep03b'},
};
export const EP03A_FRAMES = Math.round(dataA.duration * FPS);
export const EP03B_FRAMES = Math.round(dataB.duration * FPS);
const PartCtx = createContext<'a' | 'b'>('a');

type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const useLines = (n: number | string): L[] => {
  const {data} = PARTS[useContext(PartCtx)];
  const s = data.shots.find((x) => String(x.shot) === String(n))!;
  return data.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
/** кадр, на котором звучит слово k реплики */
const wf = (l: L | undefined, k: number) => (l ? Math.round(l.from + (l.words[Math.min(k, l.words.length - 1)] ?? 0) * FPS) : 0);

/* ===================================== ХЕЛПЕРЫ ===================================== */
const FACE_Y: Record<string, number> = {lily: 287};
type P = {x: number; y: number; h: number};
const at = (name: string, cx: number, cy: number, h: number): P => ({x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const rp = (p: P, u: number, v: number) => ({x: p.x - (p.h * 360) / 1040 + (u * p.h) / 520, y: p.y - (p.h * 490) / 520 + (v * p.h) / 520});
const pr = (p: P, x: number, y: number): [number, number] => [((x - p.x + (p.h * 360) / 1040) * 520) / p.h, ((y - p.y + (p.h * 490) / 520) * 520) / p.h];
const reach = (name: string, side: 'l' | 'r', p: P, tx: number, ty: number): [number, number] => {
  const lily = name.startsWith('lily');
  const sxL = lily ? 152 : 134, sy = lily ? 346 : 184; const bx = lily ? -14 : -15, by = lily ? 82 : 124;
  const [u, v] = pr(p, tx, ty);
  const sx = side === 'l' ? sxL : 360 - sxL; const b = side === 'l' ? bx : -bx;
  const a = ((Math.atan2(v - sy, u - sx) - Math.atan2(by, b)) * 180) / Math.PI;
  return [a, Math.min(1.08, Math.max(0.5, Math.hypot(u - sx, v - sy) / Math.hypot(b, by)))];
};
const mix = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeOut = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
const walkAt = (f: number, f0: number, f1: number, x0: number, x1: number, h: number, stride = 0.42) => {
  const x = lin(f, f0, f1, x0, x1);
  return {x, walk: f > f0 && f < f1 ? Math.abs(x - x0) / (stride * h) : undefined};
};
const O = '#262421';
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
const VEST = svgStr(<VestOn />);
const LILY_HANDS = {la: -25, ra: 25, front: true as const};
const LILY_BUNNY = hBunny(180, 420, 0.26);
const APRON = svgStr(
  <g stroke="#262421" strokeWidth="2.2" strokeLinejoin="round">
    <path d="M146 262 Q180 268 214 262 L220 404 Q180 412 140 404 Z" fill="#fbfaf5" />
    <rect x="160" y="300" width="40" height="30" rx="3" fill="#f1ece0" strokeWidth="1.6" />
    <rect x="190" y="200" width="30" height="14" rx="2" fill="#fff" strokeWidth="1.4" />
    <text x="205" y="210.5" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="8" fill="#c23b3b" stroke="none">DANA</text>
  </g>,
);
/** скрещённые руки (Дана): руки внутрь, кисти поверх */
const CROSS = {la: [-62, 0.78] as [number, number], ra: [62, 0.78] as [number, number], front: true as const};
/** лопата в обеих руках: углы рук → кисти → черенок */
const shovelArms = (name: string, la: [number, number], ra: [number, number], ext = 2.1) => {
  const a = handPt(name, 'l', la[0], la[1]); const b = handPt(name, 'r', ra[0], ra[1]);
  return hShovel(a[0], a[1], b[0], b[1], ext);
};

const Words: React.FC<{ls: L[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l) => l && !l.missing).map((l) => l.thought
    ? <ChainThought key={l.name} l={l} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
/** мысль цепочкой: каждая фраза — своё облачко (по таймингу слов) */
const ChainThought: React.FC<{l: L; x?: number; y?: number; tail?: [number, number]}> = ({l, x, y, tail}) => {
  const toks = l.text.replace(/—/g, ' — ').split(/\s+/).filter(Boolean);
  const parts: {text: string; i0: number}[] = []; let cur: number[] = [];
  const flush = () => {
    if (!cur.length) return;
    const n = cur.length; let m = Math.ceil(n / 2);
    const commas = cur.map((ti, k) => (/[,—]$/.test(toks[ti]) || toks[ti] === '—' ? k + 1 : -1)).filter((k) => k > 2 && k < n - 2);
    if (commas.length) m = commas.reduce((a, b) => (Math.abs(b - n / 2) < Math.abs(a - n / 2) ? b : a));
    const halves = n > 9 ? [cur.slice(0, m), cur.slice(m)] : [cur];
    halves.forEach((h) => parts.push({text: h.map((i) => toks[i]).join(' '), i0: h[0]}));
    cur = [];
  };
  toks.forEach((t, i) => { cur.push(i); if (/[.?!]$/.test(t)) flush(); });
  flush();
  const st = (k: number) => Math.round(l.from + (l.words[k] ?? l.words[l.words.length - 1] ?? 0) * FPS);
  return (<>{parts.map((p, j) => {
    const a = st(p.i0) - 2; const b = j + 1 < parts.length ? st(parts[j + 1].i0) - 9 : l.to + 6;
    return <Thought key={j} text={p.text} from={a} to={b} x={x} y={y} tail={tail} />;
  })}</>);
};

/* ===================================== ОБЩИЕ ВСТАВКИ ===================================== */
/** шкафчик изнутри без бутылки (бутылку рисуем сами) */
const LockerInside: React.FC = () => (
  <S>
    <rect width="1080" height="1920" fill="#3d4652" />
    <rect x="140" y="160" width="800" height="1640" fill="#1f252c" stroke={O} strokeWidth="10" />
    <rect x="180" y="460" width="720" height="16" fill="#555" />
    <path d="M200 200 q60 140 0 260" fill="none" stroke="#888" strokeWidth="6" />
    <path d="M220 200 h120 v220 h-120z" fill="#c9c46b" stroke={O} strokeWidth="5" opacity=".8" />
    <rect x="140" y="1420" width="800" height="380" fill="#171b21" />
  </S>
);
const BottleBig: React.FC<{x: number; y: number; s?: number; rot?: number; glint?: number}> = ({x, y, s = 1, rot = 0, glint = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-120 0 V-420 Q-120 -520 -40 -560 V-720 H40 V-560 Q120 -520 120 -420 V0 Z" fill="#a8641c" stroke={O} strokeWidth="10" />
    <path d="M-90 -40 V-400 Q-90 -470 -40 -510" fill="none" stroke="#f0b05a" strokeWidth="14" opacity=".6" />
    <rect x="-50" y="-760" width="100" height="60" rx="10" fill="#2b2b2e" stroke={O} strokeWidth="8" />
    <rect x="-56" y="-700" width="112" height="34" fill="#e8d36a" stroke={O} strokeWidth="6" />
    <text x="0" y="-676" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#5a4a00">SEALED</text>
    <rect x="-110" y="-360" width="220" height="220" rx="10" fill="#f3e6c4" stroke={O} strokeWidth="7" />
    <text x="0" y="-290" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#7a3a12">OLD</text>
    <text x="0" y="-235" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#3a1d08">WHISKEY</text>
    <path d="M0 -560 q-90 -70 -90 -10 q0 50 90 10 q90 40 90 -10 q0 -60 -90 10z" fill="#e23b3b" stroke={O} strokeWidth="7" />
    <path d="M-10 -560 l-50 120 M10 -560 l50 120" stroke="#e23b3b" strokeWidth="16" /><circle cx="0" cy="-560" r="18" fill="#c42a2a" stroke={O} strokeWidth="6" />
    {glint > 0 ? <path d="M60 -700 l12 -40 l12 40 l40 12 l-40 12 l-12 40 l-12 -40 l-40 -12 z" fill="#fff" opacity={glint} /> : null}
  </g>
);
/** кулак крупно (снизу) */
const Fist: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="9" strokeLinejoin="round">
    <path d="M-130 420 L-110 40 L120 40 L140 420 Z" fill="#e2b391" />
    <path d="M-150 40 Q-160 -100 -60 -120 L120 -120 Q170 -110 170 -30 Q170 40 110 50 L-120 60 Z" fill="#e2b391" />
    {[-100, -40, 20, 80].map((fx, i) => <path key={i} d={`M${fx} -120 q30 -${20 * k} 60 0`} fill="none" strokeWidth="7" />)}
    <path d={`M-150 -20 Q-60 ${-10 + 30 * k} 40 -10`} fill="none" strokeWidth="7" />
    <g fill="#4a3a2a" opacity=".5" stroke="none">{[[-60, 150], [10, 180], [60, 120]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="4" />)}</g>
  </g>
);
/** капля пота */
const Sweat: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
  <S><g transform={`translate(${x},${y + ((f * 3) % 120)}) scale(${s})`} opacity={1 - ((f * 3) % 120) / 140}><path d="M0 -30 Q22 0 0 22 Q-22 0 0 -30 Z" fill="#bfe6ff" stroke={O} strokeWidth="5" /></g></S>
);
const HeartPulse: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame(); const k = Math.max(0, Math.sin(f / 4.2)) ** 6;
  return <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(circle at 50% 50%, transparent 40%, rgba(150,0,0,${a * (0.25 + 0.3 * k)}) 100%)`}} />;
};
const Plaque: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 8;
  return (
    <div style={{marginTop: 70, transform: `scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: YELLOW, color: '#111', fontSize: 52, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>{text}</div>
      <div style={{fontSize: 120, marginTop: 20, transform: `translateY(${b}px)`}}>⬇️</div>
    </div>
  );
};
const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number}> = ({at: a, children, style, rot = 0}) => {
  const f = useCurrentFrame(); if (f < a) return null;
  const s = interpolate(f - a, [0, 6, 10], [0, 1.15, 1], {extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', transform: `rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 800, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', ...style}}>{children}</div>;
};
const MONEY = (n: number) => <>$6,000 · <span style={{color: '#2f9a46'}}>${n} EARNED</span></>;

/* ===================================== СЦЕНЫ ===================================== */
const KitchenDay: React.FC<{blur?: number}> = ({blur = 3}) => <BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG>;
const TableEdge: React.FC<{y?: number}> = ({y = 1480}) => (
  <S><rect x="-40" y={y} width="1160" height="70" fill="#a7825a" stroke={O} strokeWidth="9" /><rect x="-40" y={y + 70} width="1160" height={1920 - y} fill="#6e5440" /></S>
);
/** Паттерсон в щели двери на цепочке */
const PorchScene: React.FC<{open: number; knock?: number; pat?: Partial<RigProps>; ray?: Partial<RigProps> | null; closeup?: boolean}> = ({open, knock = 0, pat = {}, ray = null, closeup}) => (
  <AbsoluteFill>
    <S><PorchBack /></S>
    {open > 0.02 ? <Clip c={DOORGAP(open)}><R name="patterson" {...at('patterson', 650 + open * 60, 820, 1500)} emotion="angry" eyes="half" seed={24} {...pat} /></Clip> : null}
    <S><PorchDoor open={open} knock={knock} /></S>
    {ray ? <R name="ray_coat" x={250} y={2080} h={1850} emotion="neutral" seed={25} {...ray} /> : null}
    {closeup ? null : <Flurry a={0.5} />}
  </AbsoluteFill>
);

/* ================================ ШОТЫ: ЧАСТЬ 1 ================================ */
type SP = {d: number};
const SHOT_A: Record<string, React.FC<SP>> = {
  /* пересказ: богач → авария → чужое тело → семья боится → склад → «подарок» */
  1: ({d}) => {
    const [l] = useLines(1);
    const c1 = wf(l, 4), c2 = wf(l, 6), c3 = wf(l, 12), c4 = wf(l, 22), c5 = wf(l, 30);
    return (<>
      <Seg a={0} b={c1}><Camera dur={c1} zoom={[1, 1.06]}>
        <BG><RoadFront t={40} /></BG>
        <AbsoluteFill style={{transform: 'scale(1.1)', transformOrigin: '50% 92%'}}>
          <R name="grant" {...at('grant', 400, 1090, 1640)} emotion="raised" face="smile" seed={2} tilt={-3} />
          <ConvertibleFront cx={540} y={1770} />
        </AbsoluteFill>
      </Camera></Seg>
      <Seg a={c1} b={c2}><CrashMini d={c2 - c1} /></Seg>
      <Seg a={c2} b={c3}><Camera dur={c3 - c2} zoom={[1, 1.08]}>
        <BG blur={6}><Bathroom /></BG>
        <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...at('ray', 540, 760, 2900)} emotion="worried" eyes="wide" face="shock" seed={19} /></MirrorFrame>
      </Camera></Seg>
      <Seg a={c3} b={c4}><FearedScene d={c4 - c3} /></Seg>
      <Seg a={c4} b={c5}><Camera dur={c5 - c4} zoom={[1, 1.05]}>
        <BG><Warehouse /></BG>
        <S><VanSide x={760} y={1500} s={0.8} open={1} /></S>
        <R name="carl" x={420} y={1720} h={1100} emotion="raised" eyes="half" seed={31} tilt={-4} />
        <Night a={0.2} />
      </Camera></Seg>
      <Seg a={c5} b={d}><Camera dur={d - c5} zoom={[1.02, 1.12]}>
        <LockerInside /><S><BottleBig x={540} y={1420} /></S>
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 170}} />
      <Fade from={d - 6} to={d} a={0} b={1} />
    </>);
  },
  2: ({d}) => <TitleCard d={d} label="EPISODE 3 · PART 1"><Plaque text="Missed Episode 2? ▶ Watch it first" /></TitleCard>,
  /* искушение: рука дрожит → крупно рука → пот и сухие губы → снова тянется */
  3: ({d}) => {
    const [l] = useLines(3); const f = useCurrentFrame();
    const c1 = wf(l, 6), c2 = wf(l, 8), c3 = wf(l, 10);
    const sh = Math.sin(f * 1.9) * 3 + (rand(f) - 0.5) * 3;
    return (<>
      <Seg a={0} b={c1}><TemptWide d={c1} /></Seg>
      <Seg a={c1} b={c2}><Camera dur={c2 - c1} zoom={[1.04, 1.1]}>
        <LockerInside /><S><BottleBig x={540} y={1420} /><BigHand x={540 + sh * 4} y={1980} s={1.25} /></S>
      </Camera></Seg>
      <Seg a={c2} b={c3}><Camera dur={c3 - c2} zoom={[1, 1.06]}>
        <BG blur={10}><Lockers /></BG><Night a={0.3} />
        <R name="ray" {...at('ray', 540, 760, 5000)} emotion="worried" eyes="half" face="frown" idle={0.3} seed={33} tilt={sh / 2} hold={VEST} />
        <Sweat x={760} y={560} f={f - c2} s={1.6} />
      </Camera></Seg>
      <Seg a={c3} b={d}><Camera dur={d - c3} zoom={[1.06, 1.16]}>
        <LockerInside /><S><BottleBig x={540} y={1420} /><BigHand x={540 + sh * 6} y={lin(f, c3, d, 1980, 1640)} s={1.25} /></S>
      </Camera></Seg>
      <HeartPulse a={lin(f, 0, d, 0.4, 1)} />
      <Words ls={[l]} bubble={{y: 150}} />
    </>);
  },
  /* эхо Лили поверх бутылки */
  4: ({d}) => {
    const f = useCurrentFrame(); const ghost = interpolate(f, [0, 8, d - 10, d], [0, 0.5, 0.5, 0], {extrapolateRight: 'clamp'});
    return (<>
      <Camera dur={d} zoom={[1.1, 1.14]}><LockerInside /><S><BottleBig x={540} y={1420} /><BigHand x={540 + Math.sin(f * 1.7) * 10} y={1640} s={1.25} /></S></Camera>
      <AbsoluteFill style={{opacity: ghost, filter: 'blur(2px) grayscale(.5)'}}><R name="lily_pj" {...at('lily', 540, 700, 2600)} emotion="worried" seed={84} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1220, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, color: '#fff', opacity: Math.min(1, ghost * 2.2), WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>"...Sober?"</div>
      <HeartPulse a={1} />
    </>);
  },
  /* перелом: сердце замирает, рука в кулак → лицо Рэя: решение */
  5: ({d}) => {
    const [l] = useLines(5); const f = useCurrentFrame(); const c = wf(l, 8);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.08, 1.0]}>
        <LockerInside /><S><BottleBig x={540} y={1420} /><Fist x={540} y={1700} s={1.2} k={lin(f, 0, 12, 0, 1)} /></S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}>
        <BG blur={10}><Lockers /></BG><Night a={0.25} />
        <R name="ray" {...at('ray', 540, 760, 4200)} emotion="angry" eyes="half" seed={35} hold={VEST} />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 150}} />
    </>);
  },
  /* без лица: рука берёт бутылку за горлышко и поднимает к свету, тень Рэя на дверце */
  '5a': ({d}) => {
    const [l] = useLines('5a'); const f = useCurrentFrame();
    const grab = easeOut(f, 0, 22, 0, 1); const lift = easeOut(f, 26, 60, 0, 1);
    const by = 1420 - lift * 260; const hx = 540, hy = lin(f, 0, 22, 1980, by - 520 + 210);
    return (<>
      <Camera dur={d} zoom={[1.0, 1.12]} origin="50% 40%">
        <LockerInside />
        <AbsoluteFill style={{filter: 'brightness(0)', opacity: 0.4, transform: 'translate(-300px, 60px) scale(1.1)'}}><R name="ray" x={300} y={2300} h={2600} idle={0} seed={36} ra={[-40 * grab, 1]} /></AbsoluteFill>
        <S>
          <BottleBig x={540} y={by} rot={lift * -4} glint={lift > 0.6 ? lin(f, 50, 62, 0, 1) * (0.6 + 0.4 * Math.sin(f / 3)) : 0} />
          <BigHand x={hx} y={f < 22 ? hy : by - 520 + 210} s={1.05} rot={lift * -4} />
          <g transform="translate(260,1560) rotate(-8)"><rect x="-120" y="-80" width="240" height="160" fill="#fff59d" stroke={O} strokeWidth="6" /><text x="0" y="-10" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#333">Rough week?</text><text x="20" y="44" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#333">On me. – C.</text></g>
        </S>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 40% 30% at 50% 30%, rgba(255,214,140,.35), transparent 70%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35), transparent 30%, transparent 70%, rgba(0,0,0,.55))'}} />
      </Camera>
      <Words ls={[l]} bubble={{y: 150}} />
    </>);
  },
  /* записка: переворачивает и пишет ответ */
  6: ({d}) => {
    const f = useCurrentFrame(); const flip = lin(f, 0, 10, 0, 1); const w = lin(f, 12, d - 6, 0, 1);
    const side = flip < 0.5 ? 'front' : 'back';
    const px = 540 + (-300 + (w * 3 % 1) * 560) + Math.sin(f * 1.3) * 6, py = 900 - 120 + Math.floor(Math.min(2.99, w * 3)) * 150 + Math.cos(f * 1.7) * 4;
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <S><rect width="1080" height="1920" fill="#5e4630" /></S>
      <AbsoluteFill style={{transform: `scaleX(${Math.abs(Math.cos(flip * Math.PI))})`}}><NoteBig side={side} write={w} /></AbsoluteFill>
      {side === 'back' ? <S><g transform={`translate(${px},${py}) rotate(28)`}>
        <rect x="-9" y="-200" width="18" height="200" rx="6" fill="#2c4fa0" stroke={O} strokeWidth="5" /><path d="M-9 0 L0 22 L9 0 Z" fill="#333" stroke={O} strokeWidth="4" />
        <path d="M-70 -150 Q-90 -60 -30 -40 Q30 -20 60 -90 Q80 -150 30 -180 Q-40 -210 -70 -150 Z" fill="#e2b391" stroke={O} strokeWidth="8" />
        <rect x="-200" y="-300" width="170" height="150" rx="30" fill="#e2b391" stroke={O} strokeWidth="8" transform="rotate(20)" />
      </g></S> : null}
    </Camera>);
  },
  /* стол Карла: рука ставит бутылку, кладёт записку */
  7: ({d}) => {
    const f = useCurrentFrame(); const down = easeOut(f, 0, 22, 0, 1); const away = lin(f, 26, 38, 0, 1);
    const note = f >= 42;
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <CarlDeskTop bottle={f >= 22} note={note} />
      {f < 22 ? <S><g transform={`translate(560,${1250 - (1 - down) * 700}) scale(.62)`}><BottleBig x={0} y={0} /></g></S> : null}
      <S><BigHand x={600} y={(f < 22 ? 1250 - (1 - down) * 700 - 420 : 830 - away * 900)} s={0.8} rot={180} /></S>
      {note && f < 52 ? <S><BigHand x={760} y={1300 - lin(f, 44, 52, 0, 600)} s={0.6} rot={180} palm /></S> : null}
    </Camera>);
  },
  /* Карл возвращается, видит бутылку, берёт записку → записка крупно */
  8: ({d}) => {
    const f = useCurrentFrame(); const c = 40;
    const p = at('carl', 540, 700, 1700);
    const k = easeOut(f, 16, 30, 0, 1); const ra = mix([0, 1], [24, 0.9], k);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}>
        <BG blur={4}><CarlOffice /></BG>
        <R name="carl" {...p} emotion={f > 8 ? 'raised' : 'neutral'} eyes={f > 8 ? 'wide' : 'half'} seed={38} tilt={f > 8 ? 8 : 0} ra={ra} hold={k > 0.9 ? svgStr(<rect x={handPt('carl', 'r', ra[0], ra[1])[0] - 14} y={handPt('carl', 'r', ra[0], ra[1])[1] - 8} width="28" height="20" fill="#fff59d" stroke={O} strokeWidth="1.6" />) : ''} front="r" />
        <S><g transform="translate(540,1700) scale(.6)"><BottleBig x={0} y={0} /></g><rect x="-40" y="1700" width="1160" height="260" fill="#7a5c3e" stroke={O} strokeWidth="9" /></S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.1]}><S><rect width="1080" height="1920" fill="#4a5361" /></S><NoteBig side="back" write={1} /></Camera></Seg>
    </>);
  },
  /* «...Funny guy.» — сминает записку, ус дёргается */
  9: ({d}) => {
    const [l] = useLines(9); const f = useCurrentFrame(); const cr = lin(f, 0, 14, 0, 1);
    const tw = f % 9 < 2 ? 3 : 0;
    const p = at('carl', 540, 820, 3400); const ra: [number, number] = [30, 0.85];
    const hp = handPt('carl', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={8}><CarlOffice /></BG>
      <R name="carl" {...p} talk={talk(l)} emotion="angry" eyes="half" tilt={-3 + tw} seed={39} ra={ra} front="r"
        hold={svgStr(<g transform={`translate(${hp[0]},${hp[1] - 4})`}>{cr < 1 ? <rect x={-16 * (1 - cr * 0.5)} y={-11 * (1 - cr * 0.5)} width={32 * (1 - cr * 0.5)} height={22 * (1 - cr * 0.5)} fill="#fff59d" stroke={O} strokeWidth="1.6" /> : <circle r="9" fill="#fff59d" stroke={O} strokeWidth="1.6" />}</g>)} />
    </Camera><Words ls={[l]} /></>);
  },
  /* утро: Рэй вылезает из пикапа и проваливается в снег */
  10: ({d}) => {
    const [l] = useLines(10); const f = useCurrentFrame();
    const sink = easeOut(f, 18, 30, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG><StreetDay /></BG>
      <S><BuriedCar x={880} y={1540} s={0.8} c="#3f6fa8" /></S>
      <Clip c={pickupWin(380, 1660, 1.15)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 300, 1140, 520)} talk={talk(l)} emotion="raised" face="smile" seed={40} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={380} y={1660} s={1.15} glass={0} lights={false} /></S>
      <R name="ray_coat" x={lin(f, 0, 16, 640, 760)} y={1900 + sink * 170} h={1200} walk={f < 16 ? f / 12 : undefined} emotion={sink > 0.5 ? 'worried' : 'neutral'} eyes={sink > 0.5 ? 'wide' : 'half'} seed={41} la={sink > 0.5 ? 40 : undefined} ra={sink > 0.5 ? -40 : undefined} />
      <SnowFront y={1700} />
      <Flurry a={0.6} />
    </Camera>
    <Badge text={<>$6,000 · <span style={{color: '#c23b3b'}}>5 DAYS LEFT</span></>} from={6} />
    <SfxWord text="CRUNCH!" at={20} x={760} y={1280} size={100} color="#fff" />
    <Words ls={[l]} subsY={1430} /></>);
  },
  /* панорама: соседи откапываются, ругаются; Паттерсон заперта сугробом */
  11: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1.12, 1.0]} pan={[[-60, 0], [40, 0]]}>
      <BG><StreetDay /></BG>
      <Clip c="inset(920px 210px 860px 720px)"><AbsoluteFill style={{background: '#ffe0a0'}} /><R name="patterson" {...at('patterson', 795, 990, 300)} emotion="angry" seed={42} ra={[-120 + Math.sin(f / 3) * 15, 1]} /></Clip>
      <S>
        <BuriedCar x={200} y={1560} s={0.7} c="#b8322f" dig={0.2} />
        <BuriedCar x={830} y={1620} s={0.75} c="#3f8f4a" />
        <Shoveler x={420} y={1600} s={0.9} phase={f / 26} coat="#3f6fa8" />
        <Shoveler x={640} y={1700} s={1} phase={0} coat="#7a3a7a" hat="#2f9a46" broken mad flip />
      </S>
      <SfxWord text="#@%!" at={10} x={700} y={1180} size={80} color="#ff5a3c" />
      <Flurry a={0.5} />
    </Camera>);
  },
  /* Рэй считает: снег → дворы → ноль снегоочистителей → рынок */
  12: ({d}) => {
    const [l] = useLines(12); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={6}><StreetDay /></BG>
      <R name="ray_coat" {...at('ray', 540, 900, 3000)} emotion="raised" eyes={f > wf(l, 6) ? 'half' : 'open'} face={f > wf(l, 14) ? 'smile' : 'rest'} seed={43} tilt={2} />
      <Flurry a={0.4} />
    </Camera>
    <Pop at={wf(l, 0)} rot={-4} style={{left: 60, top: 1250, fontSize: 70, color: '#fff'}}>❄ 12" OF SNOW</Pop>
    <Pop at={wf(l, 4)} rot={3} style={{left: 520, top: 1350, fontSize: 70, color: YELLOW}}>40 DRIVEWAYS</Pop>
    <Pop at={wf(l, 6)} rot={-3} style={{left: 140, top: 1450, fontSize: 70, color: '#ff6b5a'}}>0 PLOWS</Pop>
    <Pop at={wf(l, 18)} rot={-6} style={{left: 0, right: 0, top: 1560, textAlign: 'center', fontSize: 110, color: '#4ade80'}}>= MARKET 📈</Pop>
    <Words ls={[l]} bubble={{y: 150}} /></>);
  },
  /* воспоминание: Грант со сцены */
  13: ({d}) => {
    const [l] = useLines(13); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><GrantStage t={lin(f, 0, d * 0.7, 0, 1)} /></BG>
      <R name="grant" x={540} y={1560} h={1150} talk={talk(l)} emotion="raised" face="smile" seed={44} ra={[-70 + Math.sin(f / 9) * 6, 1]} />
      <Sepia />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй вытаскивает из сугроба сломанную лопату: работа vs бизнес */
  14: ({d}) => {
    const [l] = useLines(14); const f = useCurrentFrame();
    const p = at('ray', 420, 760, 2600); const up = easeOut(f, 0, 18, 0, 1);
    const ra: [number, number] = [-40 * up, 1]; const hp = rp(p, ...handPt('ray', 'r', ra[0], ra[1]));
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={6}><StreetDay /></BG>
      <R name="ray_coat" {...p} emotion="raised" eyes="half" face={f > wf(l, 14) ? 'smile' : 'rest'} seed={45} ra={ra} front="r" />
      <S><ShovelProp x={hp.x + 10} y={hp.y + 380 * (1 - up) + 120} s={0.9} rot={-12} broken /></S>
      <SnowFront y={1820} />
    </Camera>
    <Pop at={wf(l, 0)} rot={-5} style={{left: 560, top: 380, fontSize: 64, color: '#fff'}}>$10 × 1 = JOB</Pop>
    <Pop at={wf(l, 12)} rot={4} style={{left: 520, top: 520, fontSize: 64, color: YELLOW}}>$40 × EVERY SNOW</Pop>
    <Pop at={wf(l, 22)} rot={-3} style={{left: 520, top: 660, fontSize: 80, color: '#4ade80'}}>= BUSINESS</Pop>
    <Words ls={[l]} bubble={{y: 1320}} /></>);
  },
  /* кухня: план на листе; «маркетинг» — картошка */
  15: ({d}) => {
    const [l] = useLines(15); const f = useCurrentFrame();
    const checks = f > wf(l, 3) ? 2 : f > wf(l, 1) ? 1 : 0; const draw = lin(f, wf(l, 4), d, 0, 1);
    const pen = draw > 0 ? {x: 540 + Math.sin(draw * 14) * 140, y: 1190 + Math.cos(draw * 11) * 120} : {x: 820, y: 640 + checks * 150};
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <PlanSheet checks={checks} draw={draw} />
      <S><g transform={`translate(${pen.x},${pen.y}) rotate(28)`}>
        <rect x="-9" y="-200" width="18" height="200" rx="6" fill="#111" stroke={O} strokeWidth="5" />
        <path d="M-70 -150 Q-90 -60 -30 -40 Q30 -20 60 -90 Q80 -150 30 -180 Q-40 -210 -70 -150 Z" fill="#e2b391" stroke={O} strokeWidth="8" />
        <rect x="-200" y="-300" width="170" height="150" rx="30" fill="#6e5236" stroke={O} strokeWidth="8" transform="rotate(20)" />
      </g></S>
    </Camera><Words ls={[l]} bubble={{y: 120}} /></>);
  },
  /* Лили выглядывает: «...Is that a potato?» */
  16: ({d}) => {
    const [l] = useLines(16); const f = useCurrentFrame(); const peek = tween(f, 0, 12, 260, 0);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenDay blur={4} />
      <R name="lily" {...at('lily', 700 + peek, 900, 2500)} talk={talk(l)} emotion="raised" tilt={-10} seed={46} {...LILY_HANDS} hold={LILY_BUNNY} />
      <S><rect x="0" y="0" width="470" height="1920" fill="#8f7d62" stroke={O} strokeWidth="10" /><rect x="0" y="0" width="440" height="1920" fill="#a08c6e" /></S>
    </Camera><Words ls={[l]} /></>);
  },
  /* Рэй смотрит на неё: она боится → «никаких обещаний, сделка» */
  '16a': ({d}) => {
    const [l] = useLines('16a'); const f = useCurrentFrame();
    const deal = f > wf(l, 14);
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <KitchenDay blur={10} />
      <R name="ray" {...at('ray', 540, 860, 3600)} emotion={deal ? 'raised' : 'sad'} eyes="half" face={deal ? 'smile' : 'rest'} seed={47} tilt={deal ? 3 : -4} />
    </Camera><Words ls={[l]} bubble={{y: 150}} /></>);
  },
  /* Рэй показывает лист; Лили у края стола */
  17: ({d}) => {
    const [l] = useLines(17); const f = useCurrentFrame();
    const rpz = {x: 300, y: 2000, h: 1700}; const k = easeOut(f, 0, 12, 0, 1);
    const ra: [number, number] = mix([0, 1], [-62, 0.9], k); const hp = handPt('ray', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <KitchenDay />
      <R name="ray" {...rpz} talk={talk(l)} emotion="raised" face="smile" seed={48} tilt={4} ra={ra} front="r"
        hold={svgStr(<g transform={`translate(${hp[0] + 22},${hp[1] - 30}) rotate(-6)`}><rect x="-30" y="-40" width="60" height="80" fill="#fbfaf5" stroke={O} strokeWidth="1.8" /><path d="M-14 18 Q-20 4 -6 -4 Q10 -10 16 4 Q20 16 8 22 Q-4 28 -14 18 Z" fill="none" stroke="#333" strokeWidth="1.6" /><text x="0" y="-24" textAnchor="middle" fontFamily="PatrickHand" fontSize="9" fill="#333">SNOW PASS</text></g>)} />
      <R name="lily" x={830} y={1980} h={1150} emotion="raised" tilt={-6} seed={49} {...LILY_HANDS} hold={LILY_BUNNY} />
      <TableEdge y={1640} />
    </Camera><Words ls={[l]} /></>);
  },
  18: ({d}) => {
    const [l] = useLines(18);
    return (<><Camera dur={d} zoom={[1.02, 1.12]}>
      <KitchenDay blur={10} />
      <R name="lily" {...at('lily', 540, 860, 3500)} talk={talk(l)} emotion="angry" eyes="half" tilt={6} seed={50} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} /></>);
  },
  19: ({d}) => {
    const [l] = useLines(19); const f = useCurrentFrame();
    const p = at('ray', 520, 820, 3300); const k = easeOut(f, 0, 14, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenDay blur={10} />
      <R name="ray" {...p} talk={talk(l)} emotion="raised" eyes="half" face="rest" seed={51} ra={mix([0, 1], [-30, 1], k)} front="r" />
    </Camera><Words ls={[l]} /></>);
  },
  /* рукопожатие: Лили сама касается его руки */
  20: ({d}) => {
    const [l] = useLines(20); const f = useCurrentFrame();
    const rpz = {x: 330, y: 2000, h: 1700}; const lp = {x: 800, y: 1980, h: 1150};
    const meet = {x: 590, y: 1420};
    const kR = easeOut(f, 0, 8, 0, 1); const kL = easeOut(f, 4, 16, 0, 1); const shake = f > 16 && f < 34 ? Math.sin(f * 1.4) * 14 : 0;
    const ra = mix([0, 1], reach('ray', 'r', rpz, meet.x, meet.y + shake), kR);
    const la = mix([-25, 1], reach('lily', 'l', lp, meet.x + 30, meet.y + shake + 6), kL);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenDay />
      <R name="ray" {...rpz} emotion="raised" face="smile" seed={52} tilt={5} ra={ra} front="r" />
      <R name="lily" {...lp} talk={talk(l)} emotion="raised" face={f > 18 ? 'smile' : 'rest'} tilt={-6} seed={53} la={la} ra={25} front hold={hBunny(220, 420, 0.24)} />
      <TableEdge y={1660} />
    </Camera>
    {f > 16 ? <SfxWord text="DEAL!" at={16} x={590} y={1150} size={110} color={YELLOW} /> : null}
    <Words ls={[l]} /></>);
  },
  /* таймлапс: флаер */
  21: ({d}) => {
    const f = useCurrentFrame(); const draw = lin(f, 0, d - 8, 0, 1);
    const mk = {x: 480 + Math.sin(f * 0.9) * 160, y: 900 + Math.cos(f * 0.7) * 300};
    return (<><Camera dur={d} zoom={[1, 1.03]}>
      <Flyer draw={draw} />
      {draw < 1 ? <S><g transform={`translate(${mk.x},${mk.y}) rotate(-20)`}><rect x="-14" y="-200" width="28" height="200" rx="8" fill="#e86d9a" stroke={O} strokeWidth="6" /><path d="M-14 0 L0 30 L14 0 Z" fill="#e86d9a" stroke={O} strokeWidth="5" />
        <ellipse cx="0" cy="-150" rx="70" ry="60" fill="#f1c3a4" stroke={O} strokeWidth="8" /><rect x="-60" y="-300" width="120" height="140" rx="30" fill="#4fb7b3" stroke={O} strokeWidth="8" /></g></S> : null}
    </Camera>
    <div style={{position: 'absolute', right: 40, top: 60, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>⏩ 2 HOURS LATER</div></>);
  },
  /* Дана в дверях, руки скрещены */
  22: ({d}) => {
    const [l] = useLines(22);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Hallway /></BG>
      <R name="dana_work" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="angry" eyes="half" tilt={-4} seed={54} {...CROSS} hold={APRON} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Дана застёгивает куртку и смотрит, как Лили смеётся с Рэем */
  '22a': ({d}) => {
    const [l] = useLines('22a'); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenDay blur={6} />
      <AbsoluteFill style={{filter: 'blur(3px)'}}>
        <R name="ray" x={250} y={1500} h={900} emotion="raised" face="smile" seed={55} />
        <R name="lily" x={470} y={1480} h={620} emotion="raised" face="smile" seed={56} tilt={Math.sin(f / 5) * 6} {...LILY_HANDS} />
        <TableEdge y={1400} />
      </AbsoluteFill>
      <R name="dana_coat" {...at('dana', 800, 760, 2600)} emotion="sad" eyes="half" tilt={-8} seed={57} ra={[18, 0.62]} front="r" />
    </Camera><Words ls={[l]} bubble={{x: 560, y: 160}} /></>);
  },
  /* дверь закрылась; Рэй: «словами не исправить — результатом» */
  '22b': ({d}) => {
    const [l] = useLines('22b');
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={8}><Hallway /></BG>
      <R name="ray" {...at('ray', 540, 860, 3600)} emotion="neutral" eyes="half" seed={58} tilt={-3} />
    </Camera><Words ls={[l]} bubble={{y: 150}} /></>);
  },
  /* Рэй идёт к Паттерсон → стук в дверь */
  23: ({d}) => {
    const [l] = useLines(23); const f = useCurrentFrame(); const c = wf(l, 7);
    return (<>
      <Seg a={0} b={c}><StreetWalk d={c} /></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.04]}><PorchScene open={0} knock={f > d - 22 ? (f % 8) / 8 : 0} ray={{ra: f > d - 22 ? [-60 + Math.sin(f * 1.6) * 12, 1] : 0}} /></Camera></Seg>
      {f > d - 22 ? <SfxWord text="KNOCK KNOCK" at={d - 22} x={740} y={420} size={90} color="#fff" /> : null}
      <Words ls={[l]} bubble={{y: 150}} />
    </>);
  },
  /* дверь на цепочке: «If you're selling something stolen, I'm calling the cops.» */
  24: ({d}) => <PattersonThreat d={d} />,
  pause: ({d}) => <PauseScene d={d} part="a" />,
  end: ({d}) => (<>
    <Camera dur={d} zoom={[1.1, 1.18]}><PorchScene open={0.35} closeup pat={{eyes: 'half', emotion: 'angry'}} /></Camera>
    <EndCard from={0} next={3} like nextLabel="PART 2" question={<>Will she <span style={{color: YELLOW}}>buy it?</span> 👇</>} />
  </>),
};

/* --------------------------------- составные сцены (часть 1) --------------------------------- */
/** пересказ: жена и дочь боятся Рэя */
const FearedScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const hide = easeOut(f, 4, 18, 0, 1);
  return (
    <Camera dur={d} zoom={[1, 1.06]}>
      <KitchenDay blur={3} />
      <R name="ray" x={220} y={2050} h={1700} emotion="sad" eyes="half" seed={60} tilt={6} />
      <R name="lily_pj" x={820 + hide * 90} y={1960} h={1150} emotion="worried" eyes="wide" seed={61} tilt={8 * hide} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="dana" x={720} y={2010} h={1650} emotion="worried" seed={62} tilt={-4} la={[lin(f, 2, 14, 0, 60), 1]} />
    </Camera>
  );
};
const TemptWide: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const p = {x: 250, y: 1720, h: 1150};
  const tgt = reach('ray', 'r', p, 520, 760);
  const k = easeOut(f, 0, Math.max(10, d - 6), 0, 0.85); const ra = mix([0, 1], tgt, k); const sh = Math.sin(f * 1.9) * 3;
  return (
    <Camera dur={d} zoom={[1, 1.06]} origin="45% 45%">
      <BG><Lockers /></BG>
      <S><rect x="444" y="300" width="200" height="1100" fill="#1f252c" stroke={O} strokeWidth="8" /><rect x="454" y="760" width="180" height="12" fill="#555" />
        <g transform="translate(544,760) scale(.42)"><BottleBig x={0} y={0} /></g></S>
      <R name="ray" {...p} hold={VEST} emotion="worried" eyes="wide" seed={63} tilt={6} ra={[ra[0] + sh, ra[1]]} />
      <Night a={0.3} />
    </Camera>
  );
};
const StreetWalk: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, d, 380, 900, 520, 0.4);
  return (
    <Camera dur={d} zoom={[1, 1.05]}>
      <BG><StreetDay /></BG>
      <Clip c="inset(920px 210px 860px 720px)"><AbsoluteFill style={{background: '#ffe0a0'}} /><R name="patterson" {...at('patterson', 795, 990, 300)} emotion="raised" seed={64} ra={[-100, 0.8]} /></Clip>
      {f % 40 < 6 ? <S><circle cx="805" cy="985" r="16" fill="#fff" opacity=".9" /></S> : null}
      <R name="ray_coat" x={w.x} y={1500} h={520} walk={w.walk} emotion="neutral" seed={65} hold={hFlyer(...handPt('ray', 'r', 0), 0, 0.9)} />
      <Flurry a={0.4} />
    </Camera>
  );
};
const PattersonThreat: React.FC<{d: number}> = ({d}) => {
  const ls = useLines(24); const l = ls[0]; const f = useCurrentFrame(); const open = easeOut(f, 0, 14, 0, 0.35);
  const bino = f < (l ? l.from + 6 : 20);
  return (<>
    <Camera dur={d} zoom={[1, 1.08]} origin="62% 40%">
      <PorchScene open={open} pat={{talk: talk(l), emotion: 'angry', eyes: bino ? 'open' : 'half', la: bino ? [-150, 0.8] : 0, ra: bino ? [150, 0.8] : 0}} ray={{emotion: 'raised', face: 'smile', ra: 0}} />
    </Camera>
    <Words ls={ls} subsY={1380} />
  </>);
};

/* ================================ ШОТЫ: ЧАСТЬ 2 ================================ */
const SHOT_B: Record<string, React.FC<SP>> = {
  c: ({d}) => <PattersonThreatB d={d} />,
  2: ({d}) => <TitleCard d={d} label="EPISODE 3 · PART 2"><Plaque text="Missed Part 1? ▶ Watch it first" /></TitleCard>,
  /* Рэй показывает флаер */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame(); const k = easeOut(f, 0, 12, 0, 1);
    const ra: [number, number] = mix([0, 1], [-70, 0.95], k); const hp = handPt('ray', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <PorchScene open={0.35} pat={{emotion: 'raised', eyes: 'half'}} ray={{talk: talk(l), emotion: 'raised', face: 'smile', ra, front: 'r', hold: hFlyer(hp[0] + 18, hp[1] - 26, 4, 1.6)}} />
    </Camera><Words ls={[l]} subsY={1380} /></>);
  },
  /* Паттерсон: «муж обещал 40 лет» */
  26: ({d}) => {
    const [l] = useLines(26); const f = useCurrentFrame(); const look = f < 20;
    return (<><Camera dur={d} zoom={[1.5, 1.6]} origin="66% 38%">
      <PorchScene open={0.35} closeup pat={{talk: talk(l), emotion: look ? 'raised' : 'sad', eyes: 'half', tilt: look ? 10 : -3}} />
    </Camera><Words ls={[l]} subsY={1380} /></>);
  },
  /* две двадцатки из щели */
  27: ({d}) => {
    const [l] = useLines(27); const f = useCurrentFrame(); const k = easeOut(f, 0, 16, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <PorchScene open={0.35} pat={{talk: talk(l), emotion: 'angry', eyes: 'half', la: [lin(f, 0, 16, 0, -55), 1.05], front: 'l', hold: hBills(...handPt('patterson', 'l', -55 * k, 1.05), -20, 1.2)}}
        ray={{emotion: 'raised', face: 'smile', ra: [-55 * lin(f, 14, 26, 0, 1), 1]}} />
    </Camera><Words ls={[l]} subsY={1380} /></>);
  },
  /* деньги в руке: +$40 */
  28: ({d}) => {
    const [l] = useLines(28); const f = useCurrentFrame();
    const p = at('ray', 540, 860, 3300); const ra: [number, number] = [-20, 0.9];
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={8}><StreetDay /></BG>
      <R name="ray_coat" {...p} emotion="raised" face="smile" eyes="half" seed={66} ra={ra} front="r" hold={hBills(...handPt('ray', 'r', ra[0], ra[1]), -10, 1.3)} />
      <Flurry a={0.3} />
    </Camera>
    <Pop at={4} rot={-6} style={{left: 0, right: 0, top: 1250, textAlign: 'center', fontSize: 150, color: '#4ade80'}}>+$40</Pop>
    <Badge text={MONEY(40)} from={6} />
    <Words ls={[l]} bubble={{y: 150}} /></>);
  },
  /* Рэй чистит двор Паттерсон; она в окне — палец вверх и звонит */
  29: ({d}) => {
    const [l] = useLines(29); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><StreetDay plowed={lin(f, 0, d, 0.2, 1)} /></BG>
      <Clip c="inset(920px 210px 860px 720px)"><AbsoluteFill style={{background: '#ffe0a0'}} /><R name="patterson" {...at('patterson', 795, 990, 300)} emotion="raised" face="smile" seed={67} ra={f < d / 2 ? [-120, 0.8] : [-150, 0.7]} hold={f < d / 2 ? '' : hPhone(...handPt('patterson', 'r', -150, 0.7), 0, 1.4)} front="r" /></Clip>
      <Shoveling x={960} y={1500} h={560} f={f} />
      <Flurry a={0.4} />
    </Camera>
    <Words ls={[l]} bubble={{y: 150}} /></>);
  },
  /* Дана по пути на смену замедляет шаг */
  '29a': ({d}) => {
    const [l] = useLines('29a'); const f = useCurrentFrame();
    const w = walkAt(f, 0, 30, 1150, 860, 1900, 0.36);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><StreetDay plowed={1} ours={0} /></BG>
      <Shoveling x={360} y={1500} h={520} f={f} />
      <R name="dana_coat" x={w.x} y={2080} h={1900} walk={w.walk} emotion="worried" eyes="half" seed={68} tilt={f > 30 ? -8 : 0} />
      <Flurry a={0.35} />
    </Camera><Words ls={[l]} bubble={{x: 520, y: 170}} /></>);
  },
  /* пикап Митча */
  30: ({d}) => {
    const [l] = useLines(30); const f = useCurrentFrame(); const x = easeOut(f, 0, 18, 1500, 540);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><StreetDay plowed={1} /></BG>
      <Clip c={pickupWin(x, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', x + 60, 800, 1050)} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={69} tilt={-6} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={x} y={1896} s={2.4} glass={0} lights={false} wheel={-((1500 - x) / 120) * 57.3} /></S>
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй опирается на лопату: потолок → партнёр с грузовиком */
  31: ({d}) => {
    const ls = useLines(31); const f = useCurrentFrame(); const [th, ln] = ls;
    const p = {x: 340, y: 2060, h: 1800};
    const la: [number, number] = [-30, 0.95], ra: [number, number] = [24, 0.7];
    const offer = ln && f > ln.from;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><StreetDay plowed={1} /></BG>
      <S><PickupSide x={900} y={1880} s={1.6} glass={0} lights={false} /></S>
      <R name="ray_coat" {...p} talk={talk(ln)} emotion="raised" eyes="half" face={offer ? 'smile' : 'rest'} seed={70} tilt={6} la={la} ra={ra} front
        hold={svgStr(<g><line x1={handPt('ray', 'l', la[0], la[1])[0]} y1={handPt('ray', 'l', la[0], la[1])[1] - 30} x2="210" y2="560" stroke={O} strokeWidth="9" /><line x1={handPt('ray', 'l', la[0], la[1])[0]} y1={handPt('ray', 'l', la[0], la[1])[1] - 30} x2="210" y2="560" stroke="#a7825a" strokeWidth="5.5" /></g>)} />
      <SnowFront y={1820} />
    </Camera><Words ls={ls} bubble={{y: 150}} subsY={1360} /></>);
  },
  /* Митч хитро: «...Thirty.» и достаёт лопату */
  32: ({d}) => {
    const [l] = useLines(32); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.0, 1.08]}>
      <BG blur={8}><StreetDay plowed={1} /></BG>
      <Clip c={pickupWin(540, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 600, 800, 1050)} talk={talk(l)} emotion="raised" eyes="half" face="smile" seed={71} tilt={8} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={540} y={1896} s={2.4} glass={0} lights={false} /><g transform={`translate(${lin(f, 10, 30, 1200, 860)},1120) rotate(-30)`}><ShovelProp x={0} y={0} s={0.7} /></g></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Twenty-five.» — «Deal!» */
  33: ({d}) => {
    const ls = useLines(33); const f = useCurrentFrame(); const [r1, m1] = ls;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><StreetDay plowed={1} /></BG>
      <Clip c={pickupWin(760, 1800, 1.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 820, 1150, 440)} talk={talk(m1)} emotion="raised" face="smile" seed={72} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={760} y={1800} s={1.4} glass={0} lights={false} /></S>
      <R name="ray_coat" x={300} y={1960} h={1450} talk={talk(r1)} emotion="neutral" eyes="half" seed={73} tilt={-3} />
    </Camera>
    {m1 ? <SfxWord text="DEAL!" at={m1.from} x={760} y={700} size={120} color={YELLOW} /> : null}
    <Words ls={ls} subsY={1500} /></>);
  },
  /* монтаж бизнеса: чистят вдвоём → флаеры → заказы → $240 */
  34: ({d}) => {
    const f = useCurrentFrame(); const q = Math.round(d / 4);
    const money = f < q ? 80 : f < q * 2 ? 120 : f < q * 3 ? 160 : 240;
    return (<>
      <Seg a={0} b={q}><Camera dur={q} zoom={[1, 1.05]}>
        <BG><StreetDay plowed={1} ours={1} /></BG>
        <Shoveling x={300} y={1600} h={700} f={f} />
        <Shoveling x={780} y={1640} h={700} f={f + 9} mitch />
        <Flurry a={0.4} />
      </Camera></Seg>
      <Seg a={q} b={q * 2}><Camera dur={q} zoom={[1.05, 1.0]}>
        <S><PorchBack /></S><S><PorchDoor open={0} /></S>
        <S><g transform="translate(740,1100) rotate(-6) scale(.32)"><rect x="-440" y="-700" width="880" height="1300" fill="#fbfaf5" stroke={O} strokeWidth="18" /><text x="0" y="-500" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="120" fill="#2f6db5">SNOW PASS</text><circle cx="0" cy="0" r="200" fill="#fff" stroke={O} strokeWidth="14" /><rect x="-360" y="300" width="720" height="130" rx="22" fill="#ffd23f" stroke={O} strokeWidth="12" /><text x="0" y="392" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="84">$40 / MONTH</text></g></S>
      </Camera></Seg>
      <Seg a={q * 2} b={q * 3}><Camera dur={q} zoom={[1, 1.04]}><PhoneOrders n={Math.min(5, 1 + Math.floor((f - q * 2) / 5))} /></Camera></Seg>
      <Seg a={q * 3} b={d}><Camera dur={d - q * 3} zoom={[1, 1.08]}>
        <BG blur={6}><StreetDay plowed={1} ours={1} /></BG>
        <R name="ray_coat" {...at('ray', 360, 900, 2400)} emotion="raised" face="smile" seed={74} ra={[-150, 0.9, true]} />
        <R name="mitch" {...at('mitch', 780, 930, 2300)} emotion="raised" face="smile" seed={75} hide={['acc-can']} la={[150, 0.9, true]} />
      </Camera></Seg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 170, color: '#4ade80', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', transform: `scale(${1 + 0.1 * Math.max(0, 1 - (f % q) / 6)})`}}>${money}</div>
    </>);
  },
  /* вечер: «никаких речей» → конверт на стол, какао и доля Лили */
  35: ({d}) => {
    const ls = useLines(35); const f = useCurrentFrame(); const [th, ln] = ls;
    const put = ln ? ln.from - 10 : d / 2; const k = easeOut(f, put - 14, put, 0, 1);
    const rpz = {x: 300, y: 2040, h: 1750};
    const ra = mix([0, 1], reach('ray', 'r', rpz, 520, 1560), k);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={3}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.2} />
      <R name="dana_coat" x={860} y={1990} h={1500} emotion="sad" eyes="half" tilt={-6} seed={76} />
      <R name="lily_pj" x={640} y={1990} h={1050} emotion="raised" seed={77} {...LILY_HANDS} />
      <R name="ray_coat" {...rpz} talk={talk(ln)} emotion="neutral" eyes="half" face={ln && f > ln.from ? 'smile' : 'rest'} seed={78} ra={ra} front="r" />
      <TableEdge y={1560} />
      <S>{f > put ? <><Envelope x={520} y={1540} s={0.7} /><Cocoa x={700} y={1560} s={0.8} /></> : null}</S>
      <Snowflakes />
    </Camera><Words ls={ls} bubble={{y: 150}} /></>);
  },
  36: ({d}) => {
    const [l] = useLines(36); const f = useCurrentFrame(); const ra: [number, number] = [-130 + Math.sin(f / 3) * 12, 0.9];
    return (<><Camera dur={d} zoom={[1.0, 1.08]}>
      <BG blur={8}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.2} />
      <R name="lily_pj" {...at('lily', 540, 820, 3200)} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={79} la={[130, 0.9]} ra={ra} front hold={hBills(...handPt('lily', 'r', ra[0], ra[1]), 0, 1.1)} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Дана пересчитывает → мысль «кто этот человек?» */
  37: ({d}) => {
    const [l] = useLines(37); const f = useCurrentFrame();
    const p = at('dana', 540, 800, 3000); const ra: [number, number] = [-28 + Math.sin(f / 2) * 4, 0.8];
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={8}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.2} />
      <R name="dana_coat" {...p} emotion={l && f > l.from + 30 ? 'worried' : 'raised'} eyes="half" seed={80} ra={ra} la={[-28, 0.8]} front hold={hBills(...handPt('dana', 'r', ra[0], ra[1]), -8, 1.4)} />
    </Camera>
    <Pop at={4} rot={-3} style={{left: 0, right: 0, top: 1260, textAlign: 'center', fontSize: 92, color: '#fff'}}>$6,000 − $240 = <span style={{color: YELLOW}}>$5,760</span></Pop>
    <Words ls={[l]} bubble={{y: 150}} /></>);
  },
  38: ({d}) => {
    const [l] = useLines(38);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.2} />
      <R name="ray_coat" x={260} y={2040} h={1750} emotion="raised" eyes="half" seed={81} tilt={4} />
      <R name="dana_coat" x={780} y={2010} h={1700} talk={talk(l)} emotion="sad" eyes="half" seed={82} tilt={-4} />
    </Camera><Words ls={[l]} /></>);
  },
  /* отворачивается — тень улыбки */
  39: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1.6, 1.75]} origin="50% 30%">
      <BG blur={10}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.2} />
      <R name="dana_coat" {...at('dana', 540, 700, 2400)} emotion="neutral" eyes="half" face={f > 12 ? 'smile' : 'rest'} tilt={lin(f, 0, 14, 0, -14)} seed={83} idle={0.3} />
    </Camera>);
  },
  /* ночь: Лили идёт к окну */
  40: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, d - 8, 160, 520, 1300, 0.34);
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <BG><Hallway /></BG><Night a={0.55} />
      <R name="lily_pj" x={w.x} y={1820} h={1300} walk={w.walk} emotion="neutral" eyes="half" seed={84} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera>);
  },
  /* её глазами: внедорожник, следы на расчищенной дорожке */
  41: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1.0, 1.08]}>
      <S><NightYard steps={lin(f, 0, d, 0.3, 1)} /></S><S><FrostWindow wipe={0} /></S>
    </Camera>);
  },
  /* перчатка протирает иней — за стеклом громила */
  42: ({d}) => {
    const f = useCurrentFrame(); const t = lin(f, 0, d, 0, 1);
    return (<Camera dur={d} zoom={[1.02, 1.06]}>
      <S><NightYard steps={1} /></S>
      <S><Goon x={560} y={820} s={1.15} hand={t < 0.75 ? 'wipe' : 'none'} t={t} /></S>
      <S><FrostWindow wipe={easeOut(f, 0, d * 0.7, 0.05, 1)} /></S>
    </Camera>);
  },
  /* «тсс» */
  43: ({d}) => (<Camera dur={d} zoom={[1.15, 1.3]} origin="50% 40%">
    <S><NightYard steps={1} /></S>
    <S><Goon x={560} y={820} s={1.15} hand="shh" /></S>
    <S><FrostWindow wipe={1} /></S>
  </Camera>),
  /* телефон на столе: VINCE */
  44: ({d}) => <Camera dur={d} zoom={[1, 1.06]}><PhoneText buzz={1} /><Night a={0.2} /></Camera>,
  /* Лили пятится и шепчет */
  45: ({d}) => {
    const [l] = useLines(45); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.0, 1.12]}>
      <S><NightYard steps={1} /></S><S><Goon x={560} y={820} s={1.15} /></S><S><FrostWindow wipe={1} /></S>
      <R name="lily_pj" {...at('lily', 540, lin(f, 0, d, 980, 1040), lin(f, 0, d, 3000, 2700))} talk={talk(l)} emotion="worried" eyes="wide" seed={85} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} /></>);
  },
  pause: ({d}) => <PauseScene d={d} part="b" />,
  end: ({d}) => (<>
    <Camera dur={d} zoom={[1.2, 1.3]} origin="50% 40%"><S><NightYard steps={1} /></S><S><Goon x={560} y={820} s={1.15} /></S><S><FrostWindow wipe={1} /></S></Camera>
    <EndCard from={0} next={4} like question={<>Who's at <span style={{color: YELLOW}}>the window?</span> 👇</>} />
  </>),
};

/* --------------------------------- составные (часть 2) --------------------------------- */
const PattersonThreatB: React.FC<{d: number}> = ({d}) => {
  const ls = useLines('c'); const l = ls[0]; const f = useCurrentFrame(); const open = easeOut(f, 0, 10, 0, 0.35);
  return (<>
    <Camera dur={d} zoom={[1, 1.08]} origin="62% 40%">
      <PorchScene open={open} pat={{talk: talk(l), emotion: 'angry', eyes: 'half'}} ray={{emotion: 'raised', face: 'smile', ra: 0}} />
    </Camera>
    <Words ls={ls} subsY={1380} />
    <Fade from={d - 5} to={d} a={0} b={1} />
  </>);
};
/** Рэй (или Митч) чистит снег: замах — бросок */
const Shoveling: React.FC<{x: number; y: number; h: number; f: number; mitch?: boolean}> = ({x, y, h, f, mitch}) => {
  const ph = (f % 30) / 30; const swing = Math.sin(ph * Math.PI * 2);
  const la: [number, number] = [-36 + swing * 16, 0.95], ra: [number, number] = [22 + swing * 22, 0.75];
  const name = mitch ? 'mitch' : 'ray_coat';
  const bp = {x, y, h};
  const tip = rp(bp, ...handPt('ray', 'l', la[0], la[1]));
  return (<>
    <R name={name} x={x} y={y} h={h} emotion="raised" eyes="half" seed={mitch ? 90 : 91} tilt={8 + swing * 4} la={la} ra={ra} front hide={mitch ? ['acc-can'] : undefined}
      hold={shovelArms(name, la, ra)} />
    {ph > 0.5 ? <S><SnowToss x={tip.x + 120 * (h / 600)} y={tip.y + 40} t={(ph - 0.5) * 2} /></S> : null}
  </>);
};
const Snowflakes: React.FC = () => {
  const f = useCurrentFrame();
  return <S>{Array.from({length: 14}).map((_, i) => <circle key={i} cx={120 + rand(i) * 360} cy={900 + rand(i + 5) * 700 + Math.sin((f + i * 10) / 12) * 6} r={5 + rand(i + 2) * 5} fill="#fff" opacity=".8" />)}</S>;
};


/* ===================================== ПАУЗА: Рэй ломает четвёртую стену ===================================== */
/** индекс слова в реплике (тире не считаются словами) */
const wordIdx = (l: L | undefined, re: RegExp, last = false) => {
  if (!l) return 0; const t = l.text.split(/\s+/).filter((x) => x !== '—');
  const ix = t.map((x, i) => (re.test(x) ? i : -1)).filter((i) => i >= 0);
  return ix.length ? (last ? ix[ix.length - 1] : ix[0]) : 0;
};
const TapFinger: React.FC<{at: number; x: number; y: number}> = ({at: t0, x, y}) => {
  const f = useCurrentFrame() - t0;
  if (f < -6 || f > 40) return null;
  const a = lin(f, -6, 0, 0, 1) * lin(f, 32, 40, 1, 0);
  const press = (k: number) => Math.max(0, 1 - Math.abs(f - k) / 4);
  const p = Math.max(press(4), press(14));
  const ring = (k: number) => (f >= k && f < k + 16 ? <div style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', border: '10px solid #fff', opacity: 1 - (f - k) / 16, transform: `scale(${0.4 + (f - k) / 10})`}} /> : null);
  const heart = f >= 14 ? spring({frame: f - 14, fps: FPS, config: {damping: 9, stiffness: 160}}) : 0;
  return (
    <AbsoluteFill style={{opacity: a}}>
      {ring(4)}{ring(14)}
      {heart > 0 ? <div style={{position: 'absolute', left: x - 160, top: y - 330 - (f - 14) * 3, width: 320, textAlign: 'center', fontSize: 260, transform: `scale(${heart})`}}>❤️</div> : null}
      <div style={{position: 'absolute', left: x - 40, top: y - 20 + p * 22, fontSize: 280, transform: `scale(${1 - p * 0.12})`, filter: 'drop-shadow(0 10px 0 rgba(0,0,0,.35))'}}>👆</div>
    </AbsoluteFill>
  );
};
const LikeButton: React.FC<{at: number; y: number}> = ({at: t0, y}) => {
  const f = useCurrentFrame() - t0;
  if (f < 0) return null;
  const s = spring({frame: f, fps: FPS, config: {damping: 10, stiffness: 170}});
  const on = f > 10; const press = Math.max(0, 1 - Math.abs(f - 10) / 4);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s * (1 - press * 0.15)})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '26px 60px', borderRadius: 100, background: on ? YELLOW : '#fff', border: `8px solid ${O}`, boxShadow: '0 14px 0 rgba(0,0,0,.35)', fontFamily: FONT, fontWeight: 900, fontSize: 90, color: O}}>
        <span style={{fontSize: 110, transform: `rotate(${on ? -12 + Math.sin(f / 3) * 6 : 0}deg)`, display: 'inline-block'}}>👍</span>{on ? 'LIKED!' : 'LIKE'}
      </div>
    </div>
  );
};
const LikeRain: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  return (<AbsoluteFill>{Array.from({length: 22}).map((_, i) => {
    const t = f - i * 2.2; if (t < 0) return null;
    const x = 80 + rand(i + 31) * 920; const y = 1950 - t * (18 + rand(i + 7) * 14);
    return <div key={i} style={{position: 'absolute', left: x - 60, top: y, fontSize: 90 + rand(i + 3) * 70, transform: `rotate(${Math.sin(t / 6 + i) * 18}deg)`, opacity: lin(t, 0, 4, 0, 1)}}>{i % 3 === 0 ? '❤️' : '👍'}</div>;
  })}</AbsoluteFill>);
};
const PauseScene: React.FC<{d: number; part: 'a' | 'b'}> = ({d, part}) => {
  const [l] = useLines('pause'); const f = useCurrentFrame();
  const {data} = PARTS[part];
  const prevId = part === 'a' ? '24' : '45';
  const prev = data.shots.find((s) => String(s.shot) === prevId)!;
  const Prev = (part === 'a' ? SHOT_A : SHOT_B)[prevId];
  const dim = lin(f, 0, 8, 0, 1);
  const tap = wf(l, wordIdx(l, /^Double/)); const like = wf(l, wordIdx(l, /^like[,.!]?$/, true)); const go = part === 'a' ? wf(l, wordIdx(l, /^Go/)) : wf(l, wordIdx(l, /^Trust/));
  const rise = easeOut(f, 6, 20, 1, 0);
  const wave = part === 'a' && f < tap - 4;
  const ra: [number, number, boolean] | [number, number] = wave ? [-150 + Math.sin(f / 3) * 14, 1, true] : f >= tap - 4 && f < like + 20 ? [-58, 1.05] : [-20, 0.9];
  const name = part === 'a' ? 'ray_coat' : 'ray';
  return (<>
    <AbsoluteFill style={{filter: `grayscale(${dim * 0.85}) brightness(${1 - dim * 0.45}) blur(${dim * 6}px)`}}>
      <Freeze frame={prev.frames - 1}><Prev d={prev.frames} /></Freeze>
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', opacity: dim * (Math.floor(f / 15) % 2 === 0 || f > 30 ? 1 : 0.35)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#fff', background: 'rgba(0,0,0,.55)', border: '6px solid #fff', borderRadius: 24, padding: '10px 40px', letterSpacing: 6}}>⏸ PAUSED</div>
    </div>
    <AbsoluteFill style={{transform: `translateY(${rise * 1100}px)`}}>
      <R name={name} {...at('ray', 540, 900, 2700)} talk={talk(l)} emotion={f < tap ? 'raised' : 'neutral'} face={f > like ? 'smile' : undefined} seed={95} tilt={Math.sin(f / 9) * 3}
        ra={ra as RigProps['ra']} front="r" />
    </AbsoluteFill>
    <TapFinger at={tap} x={760} y={1150} />
    <LikeButton at={like - 4} y={1380} />
    <LikeRain from={go} />
    {([[tap + 4, 'click', 0.8], [tap + 14, 'click', 0.8], [tap + 15, 'pop', 0.6], [like + 6, 'pop', 0.8], [like + 7, 'jackpot', 0.3], [go, 'jackpot', 0.35]] as [number, string, number][]).map(([t, n, v], i) => (
      <Sequence key={i} from={Math.max(0, t)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>))}
    <Subs text={l.text} from={l.from} to={l.to} words={l.words} y={1650} />
  </>);
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX_A: Record<string, Cue[]> = {
  1: [[0, 'whoosh', 0.4]], 2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]],
  3: [[0, 'heart', 0.8]], 4: [[0, 'heart', 0.9]], 5: [[0, 'hit', 0.6]], '5a': [[0, 'drone', 0.5], [22, 'clink', 0.4]],
  6: [[0, 'paper', 0.6], [14, 'paper', 0.3]], 7: [[22, 'clink', 0.7], [44, 'paper', 0.5]], 8: [[0, 'creak', 0.4], [26, 'paper', 0.5]], 9: [[0, 'paper', 0.7]],
  10: [[0, 'engine', 0.4], [0, 'wind', 0.4], [20, 'hit', 0.4]], 11: [[0, 'wind', 0.4], [8, 'buzz', 0.2]], 12: [[0, 'wind', 0.2], [-30, 'pop', 0.5]],
  13: [[0, 'whoosh', 0.3]], 14: [[0, 'wind', 0.2]], 15: [[0, 'paper', 0.3]], 16: [[0, 'pop', 0.3]], 20: [[16, 'jackpot', 0.25], [16, 'pop', 0.6]],
  21: [[0, 'whoosh', 0.4], [10, 'paper', 0.3], [30, 'paper', 0.3]], 22: [[0, 'creak', 0.3]], '22b': [[0, 'slam', 0.45]],
  23: [[0, 'wind', 0.25], [-22, 'hit', 0.5], [-14, 'hit', 0.5]], 24: [[0, 'creak', 0.8], [6, 'keys', 0.5]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};
const SFX_B: Record<string, Cue[]> = {
  c: [[0, 'creak', 0.6], [4, 'keys', 0.4]], 2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]], 25: [[0, 'paper', 0.4]],
  27: [[0, 'paper', 0.5]], 28: [[4, 'jackpot', 0.35]], 29: [[0, 'wind', 0.25]], 30: [[0, 'engine', 0.6], [16, 'honk', 0.5]],
  33: [[30, 'pop', 0.6]], 34: [[0, 'jackpot', 0.3], [27, 'jackpot', 0.3], [54, 'jackpot', 0.3], [81, 'jackpot', 0.4], [30, 'paper', 0.3], [60, 'beep', 0.4], [66, 'beep', 0.4], [72, 'beep', 0.4]],
  35: [[0, 'creak', 0.4], [-40, 'paper', 0.5]], 36: [[0, 'pop', 0.4]], 40: [[0, 'tick', 0.5], [15, 'tick', 0.5], [30, 'tick', 0.5]], 41: [[0, 'drone', 0.9]],
  42: [[0, 'creak', 0.5], [20, 'creak', 0.4]], 43: [[0, 'heart', 0.9]], 44: [[0, 'buzz', 0.9], [20, 'buzz', 0.9]], 45: [[0, 'heart', 0.7]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const Episode: React.FC<{part: 'a' | 'b'}> = ({part}) => {
  const {data, pub} = PARTS[part];
  const SHOT = part === 'a' ? SHOT_A : SHOT_B; const SFX = part === 'a' ? SFX_A : SFX_B;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const tense = part === 'b' ? data.shots.find((s) => String(s.shot) === '40')!.from : data.shots.find((s) => String(s.shot) === '24')!.from;
  const T = Math.round(data.duration * FPS);
  return (
    <PartCtx.Provider value={part}>
      <AbsoluteFill style={{background: '#000'}}>
        {data.shots.map((s) => {
          const C = SHOT[String(s.shot)];
          return C ? (
            <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
              <C d={s.frames} />
              {String(s.shot) !== '2' ? <Grade vignette={['40', '41', '42', '43', '44', '45', 'end', '3', '4', '5', '5a'].includes(String(s.shot)) ? 0.6 : 0.4} /> : null}
              {part === 'a' && String(s.shot) === '4' ? <Audio src={staticFile('ep02/lines/08_lily.wav')} volume={0.5} playbackRate={0.92} /> : null}
              {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
                <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
              ))}
            </Sequence>
          ) : null;
        })}
        {data.lines.filter((l) => !l.missing).map((l) => (
          <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`${pub}/lines/${l.line}.wav`)} /></Sequence>
        ))}
        <Sequence from={0} durationInFrames={tense + 10}><Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f) ? 0.08 : 0.18) * interpolate(f, [0, 30, tense - 20, tense], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
        {part === 'b' ? <Sequence from={tense} durationInFrames={(data.shots.find((s) => s.shot === 'pause')?.from ?? T) - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.35} loop /></Sequence> : null}
      </AbsoluteFill>
    </PartCtx.Provider>
  );
};
export const Ep03A: React.FC = () => <Episode part="a" />;
export const Ep03B: React.FC = () => <Episode part="b" />;
