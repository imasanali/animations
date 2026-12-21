import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Freeze, spring} from 'remotion';
import dataA from '../data/ep04a.json';
import dataB from '../data/ep04b.json';
import '../ep03/coat';
import './rigfix';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen, LivingRoom} from '../ep01/sets';
import {RoadFront, ConvertibleFront, BigHand, PawnTicket} from '../ep01/props';
import {Thought, Subs, Flash, TitleCard, EndCard} from '../ep01/overlays';
import {S, Night, Dawn, Sepia} from '../ep02/sets';
import {svgStr, handPt, hBunny, hPhone, Hallway, PickupSide, pickupWin, NeighborWall, NeighborWindowFrame, WIN} from '../ep02/props2';
import {Seg, Clip, Badge, CrashMini} from '../ep02/Ep02';
import {StreetDay, Flurry, ShovelProp, hShovel, hBills, FrostWindow, PhoneText, NightYard, Goon} from '../ep03/props3';
import {Snowblower, Dollhouse, KidBike, FloorLamp, FreeBox, CurbStreet, Garage, Workbench, GrantGarage, PawnFront, EarlHands, BusStop, Bus, MixerBox,
  hMixerBox, hBrush, hWrench, PhoneListing, PhoneHendersons, FrostDigit, NightYardLeaving} from './props4';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const PARTS: Record<'a' | 'b', {data: Data; pub: string}> = {
  a: {data: dataA as unknown as Data, pub: 'ep04a'},
  b: {data: dataB as unknown as Data, pub: 'ep04b'},
};
export const EP04A_FRAMES = Math.round(dataA.duration * FPS);
export const EP04B_FRAMES = Math.round(dataB.duration * FPS);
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
/** индекс слова (тире не считаются) */
const wordIdx = (l: L | undefined, re: RegExp, last = false) => {
  if (!l) return 0; const t = l.text.split(/\s+/).filter((x) => x !== '—');
  const ix = t.map((x, i) => (re.test(x) ? i : -1)).filter((i) => i >= 0);
  return ix.length ? (last ? ix[ix.length - 1] : ix[0]) : 0;
};
const ww = (l: L | undefined, re: RegExp) => wf(l, wordIdx(l, re));

/* ===================================== ХЕЛПЕРЫ ===================================== */
const FACE_Y: Record<string, number> = {lily: 287};
type P = {x: number; y: number; h: number};
const at = (name: string, cx: number, cy: number, h: number): P => ({x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeOut = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
const walkAt = (f: number, f0: number, f1: number, x0: number, x1: number, h: number, stride = 0.42) => {
  const x = lin(f, f0, f1, x0, x1);
  return {x, walk: f > f0 && f < f1 ? Math.abs(x - x0) / (stride * h) : undefined};
};
const O = '#262421';
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
const LILY_HANDS = {la: -25, ra: 25, front: true as const, over: true as const};
const LILY_BUNNY = hBunny(180, 420, 0.26);
const shovelArms = (name: string, la: [number, number], ra: [number, number], ext = 2.1) => {
  const a = handPt(name, 'l', la[0], la[1]); const b = handPt(name, 'r', ra[0], ra[1]);
  return hShovel(a[0], a[1], b[0], b[1], ext);
};
const RAISE: {la: [number, number, boolean]; ra: [number, number, boolean]} = {la: [158, 1, true], ra: [-162, 1, true]};

const Words: React.FC<{ls: L[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l) => l && !l.missing).map((l) => l.thought
    ? <ChainThought key={l.name} l={l} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
/** мысль цепочкой: каждая фраза — своё облачко */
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
  // индексы в toks содержат «—», а words — нет: пересчёт
  const wIdx = (ti: number) => toks.slice(0, ti).filter((t) => t !== '—').length;
  const st = (ti: number) => Math.round(l.from + (l.words[wIdx(ti)] ?? l.words[l.words.length - 1] ?? 0) * FPS);
  return (<>{parts.map((p, j) => {
    const a = st(p.i0) - 2; const b = j + 1 < parts.length ? st(parts[j + 1].i0) - 9 : l.to + 6;
    return <Thought key={j} text={p.text.replace(/^—\s*/, '')} from={a} to={b} x={x} y={y} tail={tail} />;
  })}</>);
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
const DEBT = (n: string, days = 4) => <>{n} · <span style={{color: '#c23b3b'}}>{days} DAYS LEFT</span></>;
/** Лили на фото объявления (поверх PhoneListing) */
const ListingLily: React.FC<{sh?: number}> = ({sh = 0}) => (
  <Clip c="inset(510px 270px 990px 270px)">
    <R name="lily" {...at('lily', 670 + sh, 690, 560)} emotion="raised" eyes="open" face="smile" seed={90} idle={0} {...RAISE} />
  </Clip>
);
const Tears: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => (
  <S>{[0, 1].map((i) => { const t = ((f + i * 22) % 44) / 44; return <path key={i} transform={`translate(${x + i * 150},${y + t * 160})`} opacity={1 - t} d="M0 -22 Q16 0 0 16 Q-16 0 0 -22 Z" fill="#bfe6ff" stroke={O} strokeWidth="4" />; })}</S>
);

/* ===================================== ОБЩИЕ СЦЕНЫ ===================================== */
const HallNight: React.FC = () => (<><BG><Hallway /></BG><Night a={0.55} /></>);
const GarageBG: React.FC<{blur?: number; evening?: boolean}> = ({blur = 4, evening}) => <BG blur={blur}><Garage evening={evening} /></BG>;
/** Дана врывается в гараж: «Whose stuff is that, Ray?!» */
const DanaAccuse: React.FC<{d: number; id: string | number}> = ({d, id}) => {
  const [l] = useLines(id); const f = useCurrentFrame(); const w = walkAt(f, 0, 10, 1200, 880, 1900, 0.36);
  const ra: [number, number] = [-20, 0.9];
  return (<><Camera dur={d} zoom={[1, 1.06]} shake={f > (l?.from ?? 0) && f < (l?.from ?? 0) + 14 ? 6 : 0}>
    <GarageBG />
    <R name="ray" x={250} y={2060} h={1750} emotion="worried" eyes="wide" seed={30} tilt={4} ra={ra} front="r" hold={hBills(...handPt('ray', 'r', ra[0], ra[1]), -10, 1.3)} />
    <R name="dana_coat" x={w.x} y={2040} h={1820} walk={w.walk} talk={talk(l)} emotion="angry" eyes="wide" seed={31} tilt={-6} la={[lin(f, 8, 16, 0, 38), 1]} front="l" />
  </Camera><Words ls={[l]} subsY={1400} /></>);
};

/* ================================ ЧАСТЬ 1 ================================ */
type SP = {d: number};
const SHOT_A: Record<string, React.FC<SP>> = {
  /* Лили стоит у окна (за стеклом громила) → Рэй подходит и заслоняет её */
  1: ({d}) => {
    const [l] = useLines(1); const f = useCurrentFrame(); const t0 = l ? l.from : 40;
    const w = walkAt(f, 4, t0 - 2, 1350, 600, 1900, 0.42);
    const hide = easeOut(f, t0, t0 + 12, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="50% 45%">
      <S><NightYard steps={1} /></S><S><Goon x={560} y={820} s={1.15} /></S><S><FrostWindow wipe={1} /></S>
      <R name="lily_pj" x={lin(hide, 0, 1, 420, 900)} y={2000} h={1250} emotion="worried" eyes="wide" seed={1} tilt={-6 * hide} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="ray" x={w.x} y={2080} h={1900} walk={w.walk} talk={talk(l)} emotion="angry" eyes="wide" seed={2} ra={f > t0 ? [lin(f, t0, t0 + 8, 0, -35), 1] : undefined} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* окно: внедорожник уезжает, на инее «4» */
  2: ({d}) => {
    const [l] = useLines(2); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <S><NightYardLeaving suvX={lin(f, 0, d, 640, 1500)} /></S>
      <S><FrostWindow wipe={1.25} cx={640} cy={1000} /></S>
      <S><FrostDigit text="4" x={330} y={1150} k={1} /></S>
    </Camera>
    <Pop at={ww(l, /^Four/)} rot={-4} style={{left: 140, top: 1500, fontSize: 110, color: '#ff5a5a'}}>4 DAYS</Pop>
    <Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* Лили выглядывает из-за ноги */
  3: ({d}) => {
    const [l] = useLines(3); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <HallNight />
      <R name="lily_pj" {...at('lily', 640, 860, 2600)} talk={talk(l)} emotion="worried" eyes="wide" seed={3} tilt={-8 + Math.sin(f / 10) * 2} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="ray" x={170} y={3100} h={3300} emotion="neutral" seed={4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй на корточках: «Not tonight» */
  4: ({d}) => {
    const [l] = useLines(4);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <HallNight />
      <R name="lily_pj" {...at('lily', 830, 980, 1700)} emotion="worried" eyes="open" seed={5} tilt={6} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="ray" {...at('ray', 380, 900, 2700)} talk={talk(l)} emotion="sad" eyes="open" face="rest" seed={6} tilt={-5} ra={[-40, 1]} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  5: ({d}) => <TitleCard d={d} label="EPISODE 4 · PART 1"><Plaque text="Missed Episode 3? ▶ Watch it first" /></TitleCard>,
  /* пересказ поверх ночного дежурства */
  6: ({d}) => {
    const [l] = useLines(6); const f = useCurrentFrame();
    const c1 = ww(l, /^Now/), c2 = ww(l, /^drunk/), c3 = ww(l, /^He$/), c4 = wf(l, wordIdx(l, /^And$/));
    return (<>
      <Seg a={0} b={c1}><Camera dur={c1} zoom={[1, 1.06]}>
        <BG><RoadFront t={40} /></BG>
        <AbsoluteFill style={{transform: 'scale(1.1)', transformOrigin: '50% 92%'}}>
          <R name="grant" {...at('grant', 400, 1090, 1640)} emotion="raised" face="smile" seed={7} tilt={-3} />
          <ConvertibleFront cx={540} y={1770} />
        </AbsoluteFill>
      </Camera></Seg>
      <Seg a={c1} b={c2}><Camera dur={c2 - c1} zoom={[1, 1.08]}>
        <BG blur={6}><Bathroom /></BG>
        <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...at('ray', 540, 760, 2900)} emotion="worried" eyes="wide" face="shock" seed={8} /></MirrorFrame>
      </Camera></Seg>
      <Seg a={c2} b={c3}><Camera dur={c3 - c2} zoom={[1, 1.06]}>
        <BG blur={3}><Kitchen table={false} fridgeArt="crossed" /></BG>
        <R name="ray" x={220} y={2050} h={1700} emotion="sad" eyes="half" seed={9} tilt={6} />
        <R name="lily_pj" x={910} y={1960} h={1150} emotion="worried" eyes="wide" seed={10} tilt={8} {...LILY_HANDS} hold={LILY_BUNNY} />
        <R name="dana" x={720} y={2010} h={1650} emotion="worried" seed={11} tilt={-4} la={[60, 1]} />
      </Camera></Seg>
      <Seg a={c3} b={c4}><Camera dur={c4 - c3} zoom={[1, 1.08]}><PhoneText buzz={1} /><Night a={0.2} /></Camera></Seg>
      <Seg a={c4} b={d}><Camera dur={d - c4} zoom={[1.05, 1.15]}>
        <BG blur={3}><LivingRoom photo={false} /></BG><Night a={0.6} />
        <R name="lily_pj" x={760} y={1420} h={700} emotion="neutral" eyes="closed" face="rest" seed={12} tilt={22} {...LILY_HANDS} hold={LILY_BUNNY} idle={0.2} />
        <R name="ray" x={300} y={2060} h={1750} emotion="worried" eyes="open" seed={13} la={[-36, 0.95]} ra={[22, 0.75]} over front hold={shovelArms('ray', [-36, 0.95], [22, 0.75])} />
      </Camera></Seg>
      <Badge text={DEBT('$5,760')} from={c4} top={250} />
      <Words ls={[l]} bubble={{y: 460}} />
    </>);
  },
  /* рассвет: считает */
  7: ({d}) => {
    const [l] = useLines(7); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={6}><LivingRoom photo={false} /></BG><Dawn />
      <R name="ray" {...at('ray', 540, 860, 3200)} emotion="raised" eyes="half" seed={14} tilt={Math.sin(f / 12) * 3} />
    </Camera>
    <Pop at={ww(l, /^Snow/)} rot={-5} style={{left: 60, top: 1180, fontSize: 92, color: '#4ade80'}}>$240 / month</Pop>
    <Pop at={ww(l, /^Vince/)} rot={4} style={{left: 300, top: 1360, fontSize: 92, color: '#ff5a5a'}}>$5,760 / 4 days</Pop>
    <Pop at={ww(l, /^speed/)} rot={-3} style={{left: 0, right: 0, top: 1560, textAlign: 'center', fontSize: 150, color: YELLOW}}>SPEED ⚡</Pop>
    <Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* утро вывоза мусора: ценники $0 */
  8: ({d}) => {
    const [l] = useLines(8); const f = useCurrentFrame(); const t0 = ww(l, /^free/);
    return (<><Camera dur={d} zoom={[1.15, 1]} origin="50% 75%">
      <BG><CurbStreet tags={lin(f, t0, t0 + 20, 0, 1)} /></BG>
      <R name="ray_coat" x={460} y={1760} h={620} emotion="raised" eyes="half" seed={15} />
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* воспоминание: гараж Гранта */
  9: ({d}) => {
    const [l] = useLines(9);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={2}><GrantGarage /></BG>
      <R name="grant" {...at('grant', 540, 900, 2500)} talk={talk(l)} emotion="raised" face="smile" seed={16} tilt={2} />
      <Sepia />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Паттерсон в окне: «call Channel 4!» */
  10: ({d}) => {
    const [l] = useLines(10); const f = useCurrentFrame(); const bino = f < (l ? l.from + 4 : 10);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><NeighborWall /></BG>
      <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}>
        <AbsoluteFill style={{background: '#ffe0a0'}} />
        <R name="patterson" {...at('patterson', 540, 790, 900)} talk={talk(l)} emotion="angry" eyes={bino ? 'open' : 'wide'} seed={17} tilt={-4 + Math.sin(f / 20) * 2}
          la={bino ? [-150, 0.8] : 0} ra={bino ? [150, 0.8] : [-125 + Math.sin(f / 3) * 8, 0.9]} over={bino} />
      </Clip>
      <S><NeighborWindowFrame /></S>
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* вся улица смотрит */
  11: ({d}) => {
    const [l] = useLines(11); const f = useCurrentFrame(); const fine = ww(l, /^Fine/);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <BG blur={7}><CurbStreet /></BG>
      <R name="ray_coat" {...at('ray', 540, 860, 3200)} emotion={f < fine ? 'sad' : 'raised'} eyes="half" face={f < fine ? 'rest' : 'smile'} seed={18} tilt={f < fine ? -4 : 3} />
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* пикап Митча; Рэй: «Back the truck up» */
  12: ({d}) => {
    const ls = useLines(12); const f = useCurrentFrame(); const [lm, lr] = ls; const c = lr ? lr.from - 4 : d;
    const x = easeOut(f, 0, 18, 1500, 540);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.04]}>
        <BG blur={4}><StreetDay plowed={1} /></BG>
        <Clip c={pickupWin(x, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
          <R name="mitch" {...at('mitch', x + 60, 800, 1050)} talk={talk(lm)} emotion="raised" eyes="wide" face="smile" seed={19} tilt={-6} hide={['acc-can']} />
        </Clip>
        <S><PickupSide x={x} y={1896} s={2.4} glass={0} lights={false} wheel={-((1500 - x) / 120) * 57.3} /></S>
        <Flurry a={0.3} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <BG blur={5}><CurbStreet /></BG>
        <R name="ray_coat" {...at('ray', 540, 860, 3000)} talk={talk(lr ? {...lr, from: lr.from - c} : undefined)} emotion="raised" eyes="half" face="smile" seed={20} ra={[-60, 1]} />
      </Camera></Seg>
      <Words ls={[lm]} subsY={1500} />
      {lr ? <Words ls={[lr]} subsY={1500} /> : null}
    </>);
  },
  /* монтаж: вещи летят в кузов */
  '12a': ({d}) => {
    const f = useCurrentFrame();
    const items = [(k: number) => <Snowblower x={0} y={0} s={0.5 * k} />, (k: number) => <Dollhouse x={0} y={0} s={0.45 * k} />, (k: number) => <KidBike x={0} y={0} s={0.5 * k} />, (k: number) => <FloorLamp x={0} y={0} s={0.5 * k} />];
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><StreetDay plowed={1} /></BG>
      <S>
        <PickupSide x={760} y={1700} s={1.7} glass={1} lights={false} />
        {items.map((it, i) => {
          const t = lin(f, i * (d / 5), i * (d / 5) + d / 4, 0, 1);
          const x = 120 + t * 540, y = 1500 - Math.sin(t * Math.PI) * 500 - t * 50;
          return t > 0 ? <g key={i} transform={`translate(${x},${y}) rotate(${t * 200})`}>{it(1)}</g> : null;
        })}
      </S>
    </Camera>);
  },
  /* гараж: руки Рэя знают моторы */
  13: ({d}) => {
    const [l] = useLines(13); const f = useCurrentFrame(); const c1 = ww(l, /^But/), c2 = wf(l, wordIdx(l, /^Ray's/, true));
    const ra: [number, number] = [-30, 0.9];
    return (<>
      <Seg a={0} b={c1}><Camera dur={c1} zoom={[1, 1.06]}>
        <GarageBG blur={3} />
        <S><Snowblower x={760} y={1700} s={0.9} open /></S>
        <R name="ray" x={320} y={2040} h={1750} emotion="worried" eyes="half" seed={21} tilt={8} ra={ra} front="r" hold={hWrench(...handPt('ray', 'r', ra[0], ra[1]), 20)} />
      </Camera></Seg>
      <Seg a={c1} b={c2}><Camera dur={c2 - c1} zoom={[1.1, 1.2]}>
        <AbsoluteFill style={{background: '#5d5448'}} />
        <S><Snowblower x={620} y={1500} s={2.2} open /></S>
        <S><BigHand x={330 + Math.sin((f - c1) / 2) * 50} y={1250 + Math.cos((f - c1) / 2) * 30} s={1.2} rot={30} /><BigHand x={860 + Math.cos((f - c1) / 2.4) * 40} y={1300} s={1.2} rot={-30} flip /></S>
      </Camera></Seg>
      <Seg a={c2} b={d}><Camera dur={d - c2} zoom={[1, 1.08]}>
        <GarageBG blur={8} />
        <R name="ray" {...at('ray', 540, 820, 3100)} emotion="raised" eyes="wide" face="smile" seed={22} tilt={-6} />
        <S><BigHand x={300} y={easeOut(f - c2, 0, 12, 2300, 1560)} s={1.25} rot={14} palm /><BigHand x={780} y={easeOut(f - c2, 2, 14, 2300, 1580)} s={1.25} rot={-14} palm flip /></S>
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
    </>);
  },
  /* мотор ревёт, Митч прыгает */
  14: ({d}) => {
    const [l] = useLines(14); const f = useCurrentFrame(); const jump = Math.abs(Math.sin(f / 4)) * 60 * (f > 4 ? 1 : 0);
    return (<><Camera dur={d} zoom={[1, 1.06]} shake={f < 20 ? 5 : 0}>
      <GarageBG blur={3} />
      <S><Snowblower x={560} y={1760} s={0.95} run smoke={lin(f, 0, d, 0.1, 1)} /></S>
      <R name="ray" x={240} y={2020} h={1500} emotion="raised" eyes="wide" face="smile" seed={23} />
      <R name="mitch" x={860} y={2000 - jump} h={1550} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={24} {...RAISE} hide={['acc-can']} />
    </Camera><Words ls={[l]} subsY={1400} /></>);
  },
  /* Лили в воротах гаража */
  15: ({d}) => {
    const [l] = useLines(15);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="75% 50%">
      <GarageBG blur={2} />
      <S><Dollhouse x={420} y={1700} s={0.8} fixed={0} /></S>
      <R name="lily" x={890} y={1560} h={1000} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={25} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  16: ({d}) => {
    const [l] = useLines(16); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <GarageBG blur={8} />
      <R name="ray" {...at('ray', 480, 860, 3000)} talk={talk(l)} emotion="raised" eyes="half" face="smile" seed={26} ra={[lin(f, 0, 10, 0, -75), 1]} front="r" />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  17: ({d}) => {
    const [l] = useLines(17);
    return (<><Camera dur={d} zoom={[1.0, 1.08]}>
      <GarageBG blur={8} />
      <R name="lily" {...at('lily', 540, 820, 3000)} talk={talk(l)} emotion="raised" eyes="half" face="smile" seed={27} tilt={-6} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* таймлапс: Лили красит, мысль про бензин */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame(); const fix = lin(f, 0, d * 0.8, 0, 1);
    const sniff = f > ww(l, /^smells/) ? -14 : 0;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <GarageBG blur={3} />
      <S><KidBike x={230} y={1780} s={0.9} /></S>
      <R name="ray" x={330} y={2000} h={1500} emotion="neutral" eyes="half" seed={28} tilt={6} ra={[-8, 0.95]} front="r" hold={hWrench(...handPt('ray', 'r', -8, 0.95), 160)} />
      <S><Dollhouse x={800} y={1910} s={0.75} fixed={fix} /></S>
      <R name="lily" x={540} y={1930} h={1000} emotion="raised" eyes={sniff ? 'closed' : 'open'} face="smile" seed={29} tilt={sniff} la={-25} ra={[-150 + Math.sin(f / 2) * 8, 1, true]} />
      <S><g transform={`translate(${720 + Math.sin(f / 2) * 10},${1570 + Math.cos(f / 2) * 6}) rotate(-40)`} stroke={O} strokeWidth="6"><rect x="-8" y="-110" width="16" height="100" fill="#c89c64" /><path d="M-14 -12 h28 l-4 40 h-20 z" fill="#d6372f" /></g></S>
    </Camera><Words ls={[l]} bubble={{y: 340, tail: [600, 1260]}} /></>);
  },
  /* фото + объявление */
  19: ({d}) => {
    const [l] = useLines(19); const f = useCurrentFrame(); const c = ww(l, /^People/);
    const ra: [number, number] = [-70, 1];
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}>
        <GarageBG blur={3} />
        <S><Dollhouse x={720} y={1740} s={0.9} fixed={1} /></S>
        <R name="lily" x={820} y={1880} h={900} emotion="raised" eyes="open" face="smile" seed={32} {...RAISE} />
        <R name="ray" x={220} y={2040} h={1700} emotion="raised" eyes="half" face="smile" seed={33} ra={ra} hold={hPhone(...handPt('ray', 'r', ra[0], ra[1]), 90, 1.6)} />
        {f > 8 && f < 14 ? <AbsoluteFill style={{background: '#fff', opacity: 1 - (f - 8) / 6}} /> : null}
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}><AbsoluteFill style={{background: '#2b241e'}} /><PhoneListing n={0} /><ListingLily /></Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
    </>);
  },
  /* телефон в огне */
  20: ({d}) => {
    const [l] = useLines(20); const f = useCurrentFrame(); const n = Math.min(5, Math.floor(f / 7));
    const st = [6, 18, 30, 42];
    return (<><Camera dur={d} zoom={[1, 1.05]} shake={2}>
      <AbsoluteFill style={{background: '#2b241e'}} /><PhoneListing n={n} /><ListingLily sh={n > 0 ? Math.sin(f * 2.2) * 4 : 0} />
    </Camera>
    {['+$350', '+$120', '+$80', '+$50'].map((t, i) => <Pop key={i} at={st[i]} rot={i % 2 ? 6 : -6} style={{left: i % 2 ? 620 : 60, top: 360 + i * 130, fontSize: 96, color: '#4ade80'}}>{t}</Pop>)}
    <Badge text={<>$5,760 · <span style={{color: '#2f9a46'}}>+$600</span></>} from={50} top={250} />
    <Words ls={[l]} subsY={1700} /></>);
  },
  /* Паттерсон ловит Дану у забора */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame(); const w = walkAt(f, 0, 16, 1200, 800, 1800, 0.36); const hus = ww(l, /^husband/);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><StreetDay plowed={1} /></BG>
      <S><rect x="-20" y="1520" width="560" height="20" fill="#f3f6f9" stroke={O} strokeWidth="6" />{Array.from({length: 7}).map((_, i) => <rect key={i} x={i * 80} y="1440" width="26" height="320" fill="#f3f6f9" stroke={O} strokeWidth="6" />)}</S>
      <R name="patterson_coat" x={280} y={1980} h={1500} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={34} tilt={8} ra={[lin(f, 4, 14, 0, -62), 1]} over="r" />
      <R name="dana_coat" x={w.x} y={2040} h={1750} walk={w.walk} emotion={f < hus ? 'neutral' : 'raised'} eyes={f < hus ? 'half' : 'wide'} face={f < hus ? 'rest' : 'shock'} seed={35} tilt={f < hus ? 0 : -4 - lin(f, hus, hus + 6, 0, 4)} />
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* глазами Даны: чужие вещи, деньги */
  22: ({d}) => {
    const [l] = useLines(22); const f = useCurrentFrame(); const c = ww(l, /^Not/); const pl = ww(l, /^Please/);
    const ra: [number, number] = [-35, 0.9];
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.1]}>
        <GarageBG blur={2} />
        <S><Snowblower x={620} y={1720} s={0.8} /><Dollhouse x={880} y={1700} s={0.6} fixed={1} /></S>
        <R name="ray" x={260} y={2000} h={1500} emotion="raised" face="smile" eyes="half" seed={36} ra={ra} front="r" hold={hBills(...handPt('ray', 'r', ra[0], ra[1]), -10, 1.5)} />
        <R name="mitch" x={820} y={1960} h={1300} emotion="raised" face="smile" seed={37} hide={['acc-can']} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}>
        <BG blur={8}><StreetDay plowed={1} /></BG>
        <R name="dana_coat" {...at('dana', 540, lin(f, pl, pl + 20, 860, 900), 3000)} emotion="sad" eyes={f < pl ? 'half' : f < pl + 26 ? 'closed' : 'half'} face="frown" seed={38}
          tilt={f < pl ? Math.sin((f - c) / 5) * 5 * lin(f, c, c + 6, 0, 1) * lin(f, pl - 10, pl, 1, 0) : lin(f, pl, pl + 14, 0, -9)} />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
    </>);
  },
  23: ({d}) => <DanaAccuse d={d} id={23} />,
  pause: ({d}) => <PauseScene d={d} />,
  end: ({d}) => (<>
    <Freeze frame={10}><DanaAccuse d={d} id={23} /></Freeze>
    <EndCard from={0} next={4} like nextLabel="PART 2" question={<>Did he <span style={{color: YELLOW}}>steal it?</span> 👇</>} />
  </>),
};

/* ================================ ЧАСТЬ 2 ================================ */
const SHOT_B: Record<string, React.FC<SP>> = {
  c: ({d}) => <DanaAccuse d={d} id="c" />,
  2: ({d}) => <TitleCard d={d} label="EPISODE 4 · PART 2"><Plaque text="Missed Part 1? ▶ Watch it first" /></TitleCard>,
  /* Рэй не оправдывается */
  24: ({d}) => {
    const [l] = useLines(24); const ra: [number, number] = [-25, 0.9];
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <GarageBG blur={8} />
      <R name="ray" {...at('ray', 540, 860, 3100)} emotion="sad" eyes="half" seed={40} tilt={-3} ra={ra} front="r" hold={hBills(...handPt('ray', 'r', ra[0], ra[1]), -10, 1.3)} />
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* Лили между родителями */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame(); const hop = Math.abs(Math.sin(f / 5)) * 30;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <GarageBG blur={4} />
      <R name="ray" x={160} y={2060} h={1800} emotion="sad" eyes="half" seed={41} />
      <R name="dana_coat" x={930} y={2040} h={1800} emotion="angry" eyes="half" seed={42} tilt={-4} />
      <R name="lily" {...at('lily', 540, 1000 - hop, 2100)} talk={talk(l)} emotion="angry" eyes="wide" face="smile" seed={43} {...RAISE} />
      <S>{[[350, 900], [730, 880]].map(([x, y], i) => <g key={i}>{[0, 1, 2].map((k) => <circle key={k} cx={x + k * 18 - 18} cy={y - hop + k * 10} r="12" fill="#d6372f" />)}</g>)}</S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* телефон: Хендерсоны */
  26: ({d}) => {
    const [l] = useLines(26); const f = useCurrentFrame(); const c = Math.min(d - 10, (l?.from ?? 0) + 18); const ra: [number, number] = [-70, 1];
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.05]}>
        <GarageBG blur={6} />
        <R name="ray" {...at('ray', 420, 860, 2800)} talk={talk(l)} emotion="neutral" eyes="open" seed={44} ra={[lin(f, 0, 10, 0, -70), 1]} hold={f > 8 ? hPhone(...handPt('ray', 'r', ra[0], ra[1]), 0, 1.6) : ''} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}><AbsoluteFill style={{background: '#2b241e'}} /><PhoneHendersons /></Camera></Seg>
      <Words ls={[l]} subsY={1700} />
    </>);
  },
  /* Дана смотрит на домик */
  27: ({d}) => {
    const [l] = useLines(27);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <GarageBG blur={8} />
      <R name="dana_coat" {...at('dana', 560, 820, 3000)} emotion="worried" eyes="half" seed={45} tilt={6} />
      <S><Dollhouse x={220} y={1900} s={0.9} fixed={1} /></S>
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* Дана уходит, счётчик */
  '27a': ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, d, 760, 1300, 1800, 0.36);
    return (<><Camera dur={d} zoom={[1, 1.03]}>
      <GarageBG blur={3} />
      <R name="ray" x={300} y={2060} h={1800} emotion="sad" eyes="half" seed={46} />
      <R name="dana_coat" x={w.x} y={2040} h={1800} walk={w.walk} emotion="sad" eyes="half" seed={47} />
    </Camera>
    <Pop at={4} rot={-3} style={{left: 0, right: 0, top: 1240, textAlign: 'center', fontSize: 88, color: '#fff'}}>$5,760 − $600 = <span style={{color: YELLOW}}>$5,160</span></Pop></>);
  },
  /* вечер: деньги на верстаке → квитанция */
  28: ({d}) => {
    const [l] = useLines(28); const c = ww(l, /^But/);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}>
        <GarageBG blur={4} evening />
        <R name="ray" {...at('ray', 540, 900, 2700)} emotion="worried" eyes="half" seed={48} la={[-40, 0.9]} ra={[40, 0.9]} over front />
        <Workbench y={1520} />
        <S>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={300 + i * 100} y={1480 - (i % 2) * 6} width="150" height="66" rx="6" fill="#8fbf7a" stroke={O} strokeWidth="5" transform={`rotate(${i * 7 - 12} ${375 + i * 100} 1510)`} />)}</S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}><AbsoluteFill style={{background: '#3e3326'}} /><PawnTicket /></Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
    </>);
  },
  /* решение: инвестиция */
  29: ({d}) => {
    const [l] = useLines(29); const f = useCurrentFrame(); const c1 = ww(l, /^Dana/), c2 = ww(l, /^Some/); const ra: [number, number] = [-30, 0.9];
    return (<>
      <Seg a={0} b={c1}><Camera dur={c1} zoom={[1, 1.06]}>
        <GarageBG blur={8} evening />
        <R name="ray" {...at('ray', 540, 860, 3000)} emotion="worried" eyes="half" seed={49} tilt={-3} />
      </Camera></Seg>
      <Seg a={c1} b={c2}><Camera dur={c2 - c1} zoom={[1.05, 1.15]}>
        <BG blur={2}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.35} />
        <R name="dana_work" x={560} y={2020} h={1650} emotion="sad" eyes="half" seed={50} tilt={-10} la={[-60, 0.8]} ra={[60, 0.8]} over front />
      </Camera></Seg>
      <Seg a={c2} b={d}><Camera dur={d - c2} zoom={[1, 1.08]}>
        <GarageBG blur={8} evening />
        <R name="ray_coat" {...at('ray', 540, 860, 3000)} emotion="raised" eyes="half" face="smile" seed={51} ra={ra} front="r" hold={hBills(...handPt('ray', 'r', ra[0], ra[1]), -10, 1.2)} />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
    </>);
  },
  /* неон ломбарда: Рэй заходит */
  30: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, d - 10, 200, 840, 1500, 0.4);
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <BG><PawnFront blink /></BG>
      <R name="ray_coat" x={w.x} y={2040} h={1500} walk={w.walk} emotion="neutral" eyes="half" seed={52} />
      <Flurry a={0.3} />
    </Camera>);
  },
  /* глазами Даны с остановки */
  31: ({d}) => {
    const [l] = useLines(31); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="40% 55%">
      <BG><BusStop /></BG>
      <Clip c="inset(860px 560px 680px 140px)"><AbsoluteFill style={{background: '#e9b75e'}} />
        <R name="ray_coat" x={270} y={1340} h={420} emotion="neutral" seed={53} ra={[lin(f, 10, 20, 0, -80), 1]} front="r" />
        <S><rect x="360" y="1150" width="180" height="120" fill="#8a6440" stroke={O} strokeWidth="5" /><circle cx="470" cy="1060" r="40" fill="#d9a882" stroke={O} strokeWidth="5" /></S>
      </Clip>
      <R name="dana_coat" x={920} y={2100} h={1700} emotion="worried" eyes="wide" seed={54} tilt={-6} />
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* Earl: лупа и квитанция */
  32: ({d}) => {
    const [l] = useLines(32); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}><EarlHands k={lin(f, 0, 20, 0, 1)} /></Camera><Words ls={[l]} subsY={500} /></>);
  },
  /* Дана звонит маме */
  33: ({d}) => {
    const [l] = useLines(33); const f = useCurrentFrame(); const ra: [number, number] = [-150, 0.62];
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <BG blur={8}><BusStop /></BG>
      <R name="dana_coat" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="sad" eyes="half" seed={55} tilt={-6} ra={ra} front="r" hold={hPhone(...handPt('dana', 'r', ra[0], ra[1]), 20, 1.5)} />
      <Tears x={440} y={900} f={f} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй выходит с коробкой — автобус увозит Дану */
  34: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 6, d, 660, 820, 900, 0.4);
    const bx = interpolate(f, [0, d * 0.35, d * 0.6, d], [2000, 760, 760, -800], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const gone = f > d * 0.5;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG><BusStop /></BG>
      <R name="ray_coat" x={w.x} y={1500} h={720} walk={w.walk} emotion="raised" face="smile" eyes="half" seed={56} la={[-35, 0.85]} ra={[35, 0.85]} over front hold={hMixerBox(180, 300, 0.3)} />
      {gone ? null : <R name="dana_coat" x={980} y={2140} h={1000} emotion="sad" eyes="half" seed={57} />}
      <S><Bus x={bx} y={1960} s={1.3} /></S>
    </Camera>
    <Pop at={Math.round(d * 0.65)} rot={-3} style={{left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 84, color: '#fff'}}>−$48 → <span style={{color: YELLOW}}>$5,112</span></Pop></>);
  },
  pause: ({d}) => <PauseScene d={d} />,
  end: ({d}) => (<>
    <Freeze frame={20}><SHOT_B_34 d={120} /></Freeze>
    <EndCard from={0} next={5} like question={<>Will Dana <span style={{color: YELLOW}}>leave?</span> 💔👇</>} />
  </>),
};
const SHOT_B_34: React.FC<SP> = (p) => SHOT_B[34](p);

/* ===================================== ПАУЗА: Рэй в камеру ===================================== */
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
const PauseScene: React.FC<{d: number}> = ({d}) => {
  const part = useContext(PartCtx); const [l] = useLines('pause'); const f = useCurrentFrame();
  const dim = lin(f, 0, 8, 0, 1);
  const tap = ww(l, /^Double/); const like = wf(l, wordIdx(l, /^like[,.!]?$/, true)); const go = ww(l, /^Go/);
  const rise = easeOut(f, 6, 20, 1, 0);
  const ra: [number, number, boolean] | [number, number] = f < tap - 4 ? [-150 + Math.sin(f / 3) * 14, 1, true] : f < like + 20 ? [-58, 1.05] : [-20, 0.9];
  return (<>
    <AbsoluteFill style={{filter: `grayscale(${dim * 0.85}) brightness(${1 - dim * 0.45}) blur(${dim * 6}px)`}}>
      {part === 'a' ? <Freeze frame={40}><DanaAccuse d={120} id={23} /></Freeze> : <Freeze frame={110}><SHOT_B_34 d={120} /></Freeze>}
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', opacity: dim * (Math.floor(f / 15) % 2 === 0 || f > 30 ? 1 : 0.35)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#fff', background: 'rgba(0,0,0,.55)', border: '6px solid #fff', borderRadius: 24, padding: '10px 40px', letterSpacing: 6}}>⏸ PAUSED</div>
    </div>
    <AbsoluteFill style={{transform: `translateY(${rise * 1100}px)`}}>
      <R name={part === 'a' ? 'ray' : 'ray_coat'} {...at('ray', 540, 900, 2700)} talk={talk(l)} emotion={f < tap ? 'worried' : 'raised'} eyes={f < tap ? 'wide' : 'open'} face={f > like ? 'smile' : undefined} seed={95} tilt={Math.sin(f / 9) * 3}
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
  1: [[0, 'heart', 0.8], [2, 'whoosh', 0.5]], 2: [[0, 'engine', 0.5], [0, 'drone', 0.5]], 3: [[0, 'heart', 0.6]], 5: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]],
  6: [[0, 'tick', 0.4]], 7: [[0, 'pop', 0.3]], 8: [[0, 'wind', 0.3]], 9: [[0, 'whoosh', 0.3]], 10: [[0, 'creak', 0.4]], 11: [[0, 'wind', 0.2]],
  12: [[0, 'engine', 0.5], [14, 'honk', 0.4]], '12a': [[0, 'whoosh', 0.5], [10, 'hit', 0.4], [20, 'whoosh', 0.5], [30, 'hit', 0.4]],
  13: [[0, 'clink', 0.4], [-30, 'clink', 0.4]], 14: [[0, 'forklift', 0.6], [0, 'roar', 0.5]], 15: [[0, 'pop', 0.3]], 17: [[0, 'pop', 0.3]],
  19: [[8, 'shutter', 0.8]], 20: [[0, 'beep', 0.4], [6, 'jackpot', 0.3], [18, 'jackpot', 0.3], [30, 'jackpot', 0.3], [42, 'jackpot', 0.3], [50, 'pop', 0.5]],
  21: [[0, 'wind', 0.25]], 22: [[0, 'heart', 0.6]], 23: [[0, 'slam', 0.6]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};
const SFX_B: Record<string, Cue[]> = {
  c: [[0, 'slam', 0.6]], 2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]], 25: [[0, 'pop', 0.4]], 26: [[0, 'beep', 0.4]],
  '27a': [[0, 'creak', 0.4], [4, 'pop', 0.5]], 28: [[0, 'paper', 0.5]], 30: [[0, 'wind', 0.3], [-10, 'ring', 0.4]], 31: [[0, 'heart', 0.6]],
  32: [[0, 'paper', 0.4]], 33: [[0, 'beep', 0.3]], 34: [[0, 'engine', 0.6], [10, 'horn', 0.3]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]],
  end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const Episode: React.FC<{part: 'a' | 'b'}> = ({part}) => {
  const {data, pub} = PARTS[part];
  const SHOT = part === 'a' ? SHOT_A : SHOT_B; const SFX = part === 'a' ? SFX_A : SFX_B;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const tenseId = part === 'a' ? '21' : '30';
  const tense = data.shots.find((s) => String(s.shot) === tenseId)!.from;
  const pauseFrom = data.shots.find((s) => s.shot === 'pause')?.from ?? T;
  const m0 = part === 'a' ? data.shots.find((s) => String(s.shot) === '6')!.from : 0;
  const titleId = part === 'a' ? '5' : '2';
  const night = part === 'a' ? ['1', '2', '3', '4', '6', 'end'] : ['28', '29', '30', '31', '32', '33', '34', 'pause', 'end'];
  return (
    <PartCtx.Provider value={part}>
      <AbsoluteFill style={{background: '#000'}}>
        {data.shots.map((s) => {
          const C = SHOT[String(s.shot)];
          return C ? (
            <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
              <C d={s.frames} />
              {String(s.shot) !== titleId ? <Grade vignette={night.includes(String(s.shot)) ? 0.6 : 0.4} /> : null}
              {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
                <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
              ))}
            </Sequence>
          ) : null;
        })}
        {data.lines.filter((l) => !l.missing).map((l) => (
          <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`${pub}/lines/${l.line}.wav`)} /></Sequence>
        ))}
        {m0 > 0 ? <Sequence from={0} durationInFrames={m0}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence> : null}
        <Sequence from={m0} durationInFrames={tense - m0 + 10}>
          <Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f + m0) ? 0.08 : 0.18) * interpolate(f, [0, 30, tense - m0 - 20, tense - m0], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
        <Sequence from={tense} durationInFrames={pauseFrom - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence>
      </AbsoluteFill>
    </PartCtx.Provider>
  );
};
export const Ep04A: React.FC = () => <Episode part="a" />;
export const Ep04B: React.FC = () => <Episode part="b" />;
