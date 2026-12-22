import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Freeze, spring} from 'remotion';
import dataA from '../data/ep05a.json';
import dataB from '../data/ep05b.json';
import '../ep03/coat';
import '../ep04/rigfix';
import './rig5';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {RIGS} from '../characters/rigs';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen, Sink} from '../ep01/sets';
import {Thought, Subs, TitleCard, EndCard, Sparkles} from '../ep01/overlays';
import {S, Night, Dawn, Warehouse, VestOn} from '../ep02/sets';
import {svgStr, handPt, hBunny, hPen, hBox, Hallway, OutsideNight, BedroomWall, Wardrobe, NeighborWall, NeighborWindowFrame, WIN, WarehouseExt} from '../ep02/props2';
import {Seg, Clip, Badge} from '../ep02/Ep02';
import {StreetDay, Flurry, FrostWindow, NightYard} from '../ep03/props3';
import {Garage, Workbench, BusStop, Bus, MixerBox, hMixerBox, FrostDigit, NightYardLeaving, hWrench} from '../ep04/props4';
import {Mixer, LilyCard, TicketRedeemed, WallClock, Suitcase, PhoneChat, hTablet, hBadge, foam, hRazor} from './props5';
import {BigHand} from '../ep01/props';
import {Sepia, Lockers, Van as VanBack} from '../ep02/sets';
import {hVest, VanSide} from '../ep02/props2';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const PARTS: Record<'a' | 'b', {data: Data; pub: string}> = {
  a: {data: dataA as unknown as Data, pub: 'ep05a'},
  b: {data: dataB as unknown as Data, pub: 'ep05b'},
};
export const EP05A_FRAMES = Math.round(dataA.duration * FPS);
export const EP05B_FRAMES = Math.round(dataB.duration * FPS);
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
const wf = (l: L | undefined, k: number) => (l ? Math.round(l.from + (l.words[Math.min(k, l.words.length - 1)] ?? 0) * FPS) : 0);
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
const RAISE: {la: [number, number, boolean]; ra: [number, number, boolean]} = {la: [158, 1, true], ra: [-162, 1, true]};
const VEST = svgStr(<VestOn />);
/** бинокль у глаз (координаты рига) + руки, которые его держат */
const BINO = svgStr(<g stroke={O} strokeWidth="2.4" strokeLinejoin="round">
  <rect x="166" y="98" width="28" height="10" rx="3" fill="#2b2b2e" />
  <rect x="140" y="88" width="32" height="36" rx="8" fill="#3a3a3e" /><rect x="188" y="88" width="32" height="36" rx="8" fill="#3a3a3e" />
  <ellipse cx="156" cy="88" rx="14" ry="5" fill="#8fb4d8" /><ellipse cx="204" cy="88" rx="14" ry="5" fill="#8fb4d8" />
</g>);
const BINO_ARMS = {la: [-179, 0.54] as [number, number], ra: [179, 0.54] as [number, number], over: true as const, front: true as const, hold: BINO};
/** плавный переход позы руки */
const armMix = (k: number, a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Карл без планшета-клипборда: свободная левая рука (как в Ep02) */
const carlFree = (a: number | [number, number] = 0, item = ''): Partial<RigProps> => {
  const r = RIGS.carl; const [ang, k] = Array.isArray(a) ? a : [a, 1];
  const tf = `rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)`;
  return {hide: ['left-arm', 'acc-clipboard', 'left-hand'], hold: `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rarm}</g></g>` + item + `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rh}</g></g>`};
};

const Words: React.FC<{ls: (L | undefined)[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l): l is L => !!l && !l.missing).map((l) => l.thought
    ? <ChainThought key={l.name} l={l} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
const ChainThought: React.FC<{l: L; x?: number; y?: number; tail?: [number, number]}> = ({l, x, y = 340, tail}) => {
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
const Tears: React.FC<{x: number; y: number; f: number; gap?: number}> = ({x, y, f, gap = 150}) => (
  <S>{[0, 1].map((i) => { const t = ((f + i * 22) % 44) / 44; return <path key={i} transform={`translate(${x + i * gap},${y + t * 160})`} opacity={1 - t} d="M0 -22 Q16 0 0 16 Q-16 0 0 -22 Z" fill="#bfe6ff" stroke={O} strokeWidth="4" />; })}</S>
);
const DEBT = (n: string, days: number, extra?: string) => <>{n} · <span style={{color: '#c23b3b'}}>{days} DAYS LEFT</span>{extra ? <> · <span style={{color: '#c23b3b'}}>{extra}</span></> : null}</>;
/** стол на переднем плане (кухня) */
const TableFront: React.FC<{y?: number; x0?: number; x1?: number}> = ({y = 1500, x0 = -40, x1 = 1120}) => (
  <S><rect x={x0} y={y} width={x1 - x0} height="60" fill="#a7825a" stroke={O} strokeWidth="8" /><rect x={x0} y={y + 60} width={x1 - x0} height="400" fill="#6f5a45" /></S>
);
const KitchenNight: React.FC<{blur?: number; dark?: number}> = ({blur = 3, dark = 0.55}) => (<><BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={dark} /></>);
const Lamp: React.FC<{x: number; y: number; a?: number}> = ({x, y, a = 0.35}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,214,140,${a}) 0%, rgba(255,214,140,0) 45%)`, mixBlendMode: 'screen'}} />
);

/* ===================================== ОБЩИЕ СЦЕНЫ ===================================== */
/** стол на кухне: миксер с бантом, открытка, квитанция */
const TableGift: React.FC<{x?: number; y?: number; s?: number; bow?: number; card?: number}> = ({x = 420, y = 1500, s = 0.62, bow = 1, card = 1}) => (
  <S>
    <Mixer x={x} y={y} s={s} clean={1} bow={bow} />
    {card ? <LilyCard x={x + 300 * s} y={y - 20 * s} s={0.45 * s * 1.6} rot={-10} /> : null}
    <TicketRedeemed x={x - 330 * s} y={y - 20 * s} s={0.55 * s * 1.6} rot={8} />
  </S>
);
/** Дана с чемоданом останавливается у кухни; Рэй спит за столом */
const DanaFindsBow: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, Math.min(40, d - 10), 1180, 720, 1800, 0.36);
  const ra: [number, number] = [-24, 0.95];
  return (<Camera dur={d} zoom={[1, 1.06]} origin="45% 70%">
    <KitchenNight dark={0.65} />
    <R name="ray_clean" x={250} y={2000} h={1650} emotion="neutral" eyes="closed" face="rest" seed={11} tilt={24} idle={0.4} la={[-40, 0.7]} ra={[40, 0.7]} over />
    <TableFront y={1460} x0={-40} x1={760} />
    <TableGift x={430} y={1460} s={0.55} />
    <Lamp x={430} y={1250} a={0.18} />
    <R name="dana_coat" x={w.x} y={2040} h={1800} walk={w.walk} emotion="sad" eyes={f > 44 ? 'wide' : 'half'} face={f > 44 ? 'shock' : 'rest'} seed={12} tilt={f > 44 ? -6 : 0}
      ra={ra} front="r" hold={''} />
    <S><Suitcase x={w.x + 250} y={2000} s={0.75} handle={1} /></S>
  </Camera>);
};


/** крупно: ремонт миксера в три шага — провод, вмятина, полировка */
const Fist: React.FC<{x: number; y: number; rot?: number; children?: React.ReactNode}> = ({x, y, rot = 0, children}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} stroke={O} strokeLinejoin="round">
    {children}
    <path d="M-70 40 L-60 260 L80 260 L70 40 Z" fill="#f5f4f0" strokeWidth="8" />
    <rect x="-75" y="-55" width="150" height="110" rx="45" fill="#e2b391" strokeWidth="8" />
    <path d="M-40 -55 v30 M0 -55 v30 M40 -55 v30" stroke={O} strokeWidth="5" />
    <path d="M-75 0 q-30 -10 -20 -45" fill="#e2b391" strokeWidth="7" />
  </g>
);
const RepairInsert: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const n = d / 3; const step = Math.min(2, Math.floor(f / n)); const p = (f - step * n) / n;
  const clean = step / 3 + p / 3;
  const MX = 540, MY = 1520, MS = 1.45;
  const pt = (x: number, y: number): [number, number] => [MX + x * MS, MY + y * MS];
  const labels = ['1 · NEW CORD', '2 · FIX THE DENT', '3 · POLISH'];
  let tool: React.ReactNode = null;
  if (step === 0) { const [x, y] = pt(230, 0); tool = (
    <g>
      <path d={`M${x + 60} ${y + 10} Q${x + 200} ${y + 40} ${x + 260} ${y + 220}`} fill="none" stroke="#2b2b2b" strokeWidth="16" strokeLinecap="round" />
      <Fist x={x + 10} y={y + 120} rot={-40 + Math.sin(f / 2) * 18}><rect x="-12" y="-190" width="24" height="140" fill="#9aa0a8" strokeWidth="5" /><rect x="-22" y="-80" width="44" height="40" rx="8" fill="#d6372f" strokeWidth="5" /></Fist>
    </g>); }
  if (step === 1) { const [x, y] = pt(-55, -330); const hit = Math.abs(Math.sin(f / 4)); tool = (
    <Fist x={x - 230} y={y + 120 - hit * 60} rot={-30 - hit * 25}><rect x="-12" y="-260" width="24" height="200" fill="#a7825a" strokeWidth="5" /><rect x="-60" y="-320" width="120" height="70" rx="16" fill="#3a3a3a" strokeWidth="6" /></Fist>); }
  if (step === 2) { const [x, y] = pt(-30, -180); const a = f / 5; tool = (
    <g transform={`translate(${x + Math.cos(a) * 90},${y + Math.sin(a) * 60})`}>
      <path d="M-90 -50 Q-20 -90 80 -50 Q100 20 60 60 Q-20 80 -90 50 Q-110 0 -90 -50Z" fill="#f2c94c" stroke={O} strokeWidth="7" />
      <Fist x={10} y={60} rot={-10} />
    </g>); }
  return (<Camera dur={d} zoom={[1.02, 1.08]}>
    <BG blur={8}><Garage evening /></BG>
    <S>
      <rect x="-40" y="1520" width="1160" height="420" fill="#8a6a4a" stroke={O} strokeWidth="9" />
      <Mixer x={MX} y={MY} s={MS} clean={clean} whisk={step === 2} />
      {step === 1 ? <g transform={`translate(${pt(-55, -330).join(',')})`} opacity={Math.abs(Math.sin(f / 4)) > 0.9 ? 1 : 0}><path d="M0 -30 L8 -8 L30 0 L8 8 L0 30 L-8 8 L-30 0 L-8 -8Z" fill="#fff" stroke={O} strokeWidth="4" /></g> : null}
      {tool}
    </S>
    {step === 2 && p > 0.4 ? <Sparkles x={540} y={1150} r={320} n={8} /> : null}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1660, display: 'flex', justifyContent: 'center'}}>
      <div key={step} style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#111', background: YELLOW, border: '6px solid #000', borderRadius: 18, padding: '8px 30px', transform: `scale(${easeOut(f - step * n, 0, 8, 0.6, 1)})`}}>{labels[step]}</div>
    </div>
  </Camera>);
};

/* ================================ ЧАСТЬ 1 ================================ */
type SP = {d: number};
const SHOT_A: Record<string, React.FC<SP>> = {
  /* автобус уезжает, Рэй идёт с коробкой */
  1: ({d}) => {
    const [l] = useLines(1); const f = useCurrentFrame();
    const bx = lin(f, 0, 70, 760, -900); const w = walkAt(f, 30, d - 20, 1250, 560, 1500, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 70%">
      <BG><BusStop /></BG><Night a={0.45} />
      <R name="ray_coat" x={w.x} y={2000} h={1500} walk={w.walk} emotion="raised" face="smile" eyes="half" seed={1} la={[-35, 0.85]} ra={[35, 0.85]} over front hold={hMixerBox(180, 300, 0.3)} />
      <S><Bus x={bx} y={1960} s={1.3} /></S>
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} /></>);
  },
  2: ({d}) => <TitleCard d={d} label="EPISODE 5 · PART 1"><Plaque text="Missed Episode 4? ▶ Watch it first" /></TitleCard>,
  /* «What's in the box?» */
  3: ({d}) => {
    const [ll, lr] = useLines(3); const f = useCurrentFrame(); const peek = easeOut(f, 0, 14, 1200, 900);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenNight dark={0.35} />
      <R name="lily_pj" {...at('lily', peek, 1000, 1350)} talk={talk(ll)} emotion="raised" eyes="wide" seed={3} tilt={-10} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="ray_coat" x={300} y={2060} h={1800} talk={talk(lr)} emotion="raised" eyes="half" face={lr && f > lr.to ? 'smile' : 'rest'} seed={4} tilt={6} />
      <TableFront y={1560} />
      <S><MixerBox x={560} y={1570} s={0.85} /></S>
      <Lamp x={560} y={1300} a={0.2} />
    </Camera><Words ls={[ll, lr]} subsY={1450} /></>);
  },
  /* грязный миксер */
  4: ({d}) => {
    const [ll, lt] = useLines(4); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.02, 1.1]} origin="50% 70%">
      <KitchenNight dark={0.35} />
      <R name="ray_coat" x={220} y={2060} h={1800} emotion="sad" eyes="half" seed={5} tilt={8} />
      <R name="lily_pj" x={910} y={1960} h={1150} talk={talk(ll)} emotion="worried" eyes="open" seed={6} tilt={8} {...LILY_HANDS} hold={LILY_BUNNY} />
      <TableFront y={1560} x1={740} />
      <S><Mixer x={440} y={1565} s={0.9} clean={0} whisk={false} /></S>
      <Lamp x={520} y={1300} a={0.15} />
    </Camera><Words ls={[ll, lt]} subsY={1450} /></>);
  },
  /* гараж ночью: ремонт, Лили рисует открытку */
  5: ({d}) => {
    const [l] = useLines(5); const f = useCurrentFrame(); const c0 = 70;
    const ra: [number, number] = [-48 + Math.sin(f / 2.5) * 8, 1];
    return (<>
      <Seg a={0} b={c0}><Camera dur={c0} zoom={[1, 1.08]} origin="45% 75%">
        <BG blur={3}><Garage evening /></BG>
        <R name="ray" x={250} y={2000} h={1600} emotion="neutral" eyes="half" seed={7} tilt={10} ra={ra} over="r" front="r" hold={hWrench(...handPt('ray', 'r', ra[0], ra[1]), 60)} />
        <R name="lily_pj" x={900} y={1780} h={1050} emotion="raised" eyes="half" face="smile" seed={8} tilt={10} la={[-30, 0.8]} ra={[30 + Math.sin(f / 2) * 6, 0.8]} over front hold={hPen(...handPt('lily', 'r', 30, 0.8), 30)} />
        <Workbench y={1560} />
        <S><Mixer x={560} y={1560} s={0.7} clean={0} whisk={false} /><LilyCard x={880} y={1530} s={0.42} rot={-6} /></S>
      </Camera></Seg>
      <Seg a={c0} b={d}><RepairInsert d={d - c0} /></Seg>
      <Words ls={[l]} />
    </>);
  },
  /* миксер сияет, Лили уснула */
  6: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1, 1.08]} origin="50% 75%">
      <BG blur={3}><Garage evening /></BG>
      <R name="lily_pj" x={880} y={1790} h={1050} emotion="neutral" eyes="closed" face="rest" seed={9} tilt={28} idle={0.3} {...LILY_HANDS} />
      <Workbench y={1560} />
      <S><Mixer x={480} y={1560} s={0.7} clean={1} bow={easeOut(f, 6, 18, 0, 1)} /><LilyCard x={850} y={1530} s={0.42} rot={-6} /></S>
      <Sparkles x={480} y={1400} r={220} n={8} />
    </Camera>);
  },
  /* зеркало: то самое лицо */
  7: ({d}) => {
    const [l] = useLines(7);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={6}><Bathroom /></BG>
      <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...at('ray', 540, 760, 2900)} emotion="sad" eyes="half" seed={13} idle={0.3} /></MirrorFrame>
    </Camera><Words ls={[l]} bubble={{y: 1480}} /></>);
  },
  /* бритьё */
  8: ({d}) => {
    const f = useCurrentFrame(); const p = lin(f, 6, d - 6, 0, 1);
    const x0 = 143 + p * 76, y0 = 128 + Math.sin(p * Math.PI) * 18;
    return (<Camera dur={d} zoom={[1.08, 1.12]}>
      <BG blur={6}><Bathroom /></BG>
      <MirrorFrame><BG blur={8}><Bathroom /></BG>
        <R name="ray_shaved" {...at('ray', 540, 760, 2900)} emotion="neutral" eyes="half" seed={14} idle={0} tilt={0} hold={foam(p) + hRazor(x0, y0, -70)} />
      </MirrorFrame>
    </Camera>);
  },
  /* «There you are, Ray» */
  9: ({d}) => {
    const [l] = useLines(9);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><Bathroom /></BG>
      <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray_shaved" {...at('ray', 540, 760, 2900)} emotion="raised" eyes="open" face="smile" seed={15} tilt={-4} /></MirrorFrame>
      <Sparkles x={540} y={820} r={420} n={10} />
    </Camera><Words ls={[l]} bubble={{y: 1480}} /></>);
  },
  /* стирает футболку → чистая футболка */
  '9b': ({d}) => {
    const [l] = useLines('9b'); const f = useCurrentFrame(); const c = Math.round(d * 0.5); const st = lin(f, 6, c - 6, 1, 0);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.05, 1.12]}>
        <BG blur={6}><Bathroom /></BG>
        <S>
          <ellipse cx="540" cy="1240" rx="420" ry="150" fill="#cfd6d6" stroke={O} strokeWidth="9" />
          <ellipse cx="540" cy="1240" rx="370" ry="118" fill="#a9c7d6" />
          <g transform={`translate(540,1230) rotate(${Math.sin(f / 2) * 4})`}>
            <path d="M-220 -60 L-120 -110 Q0 -70 120 -110 L220 -60 L180 20 L120 0 L120 110 L-120 110 L-120 0 L-180 20 Z" fill="#f5f4f0" stroke={O} strokeWidth="7" strokeLinejoin="round" />
            <g opacity={st}><path d="M-50 -40 Q-20 -70 20 -45 Q40 -10 10 30 Q0 60 -10 80 Q-30 60 -30 30 Q-70 0 -50 -40Z" fill="#6d4734" opacity=".7" /><ellipse cx="80" cy="40" rx="30" ry="18" fill="#9e8747" opacity=".6" /><ellipse cx="-80" cy="60" rx="22" ry="14" fill="#78756e" opacity=".55" /></g>
          </g>
          {Array.from({length: 18}).map((_, i) => <circle key={i} cx={240 + rand(i) * 600} cy={1170 + rand(i + 3) * 120 - ((f * (1 + rand(i + 9))) % 60)} r={10 + rand(i + 5) * 16} fill="#fff" stroke="#cfe0ea" strokeWidth="3" opacity=".9" />)}
          <BigHand x={170 + Math.sin(f / 1.5) * 25} y={1330} s={0.5} rot={70} skin="#e2b391" />
          <BigHand x={910 - Math.sin(f / 1.5) * 25} y={1330} s={0.5} rot={-70} flip skin="#e2b391" />
        </S>
        <Sink y={1500} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]}>
        <BG blur={6}><Bathroom /></BG>
        <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray_clean" {...at('ray', 540, 760, 2900)} emotion="raised" eyes="open" face="smile" seed={15} tilt={-3} /></MirrorFrame>
        <Sparkles x={540} y={1250} r={380} n={10} />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 400}} />
    </>);
  },
  /* полночь: подарок на столе */
  10: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1, 1.05]} origin="50% 70%">
      <KitchenNight dark={0.5} />
      <S><WallClock x={870} y={260} s={0.9} h={0} m={40 + f / 30} /></S>
      <R name="ray_clean" x={250} y={2000} h={1650} emotion="raised" eyes="open" face="smile" seed={16} tilt={4} />
      <TableFront y={1460} x0={-40} x1={1120} />
      <TableGift x={560} y={1460} s={0.6} />
      <Lamp x={560} y={1250} a={0.3} />
    </Camera>);
  },
  /* 1:20 — уснул */
  11: ({d}) => (
    <Camera dur={d} zoom={[1.04, 1.08]} origin="50% 70%">
      <KitchenNight dark={0.7} />
      <S><WallClock x={870} y={260} s={0.9} h={1} m={20} /></S>
      <R name="ray_clean" x={250} y={2000} h={1650} emotion="neutral" eyes="closed" face="rest" seed={17} tilt={24} idle={0.4} la={[-40, 0.7]} ra={[40, 0.7]} over />
      <TableFront y={1460} />
      <TableGift x={560} y={1460} s={0.6} />
      <Lamp x={560} y={1250} a={0.12} />
    </Camera>
  ),
  /* 01:30 — Дана приходит */
  12: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 16, d, 900, 560, 1900, 0.36);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG><Hallway /></BG>
      <S><rect x="760" y="420" width="280" height="1060" fill="#0e1424" stroke={O} strokeWidth="10" /><g opacity={lin(f, 0, 14, 0, 1)}><rect x="770" y="430" width="260" height="1040" fill="#1a2440" /></g></S>
      <Night a={0.6} />
      <R name="dana_coat" x={w.x} y={2040} h={1900} walk={w.walk} emotion="sad" eyes="half" face="frown" seed={18} tilt={-4} />
      <Tears x={w.x - 80} y={760} f={f} gap={120} />
    </Camera><Caption text="1:30 AM" sub="Dana is home from her night shift at the diner" from={2} top={1480} /></>);
  },
  /* Дана пакует чемодан */
  13: ({d}) => {
    const [l] = useLines(13); const f = useCurrentFrame(); const ra: [number, number] = [-25 + Math.sin(f / 5) * 8, 1];
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={2}><BedroomWall /><Wardrobe open={1} vest={false} x={600} /></BG><Night a={0.55} />
      <R name="dana_coat" x={420} y={2040} h={1800} emotion="sad" eyes="half" face="frown" seed={19} tilt={8} ra={ra} front="r" />
      <S><Suitcase x={760} y={1990} s={0.9} handle={0} /></S>
    </Camera><Words ls={[l]} /></>);
  },
  14: ({d}) => <DanaFindsBow d={d} />,
  pause: ({d}) => <PauseScene d={d} />,
  end: ({d}) => (<>
    <Freeze frame={60}><DanaFindsBow d={120} /></Freeze>
    <EndCard from={0} next={5} like nextLabel="PART 2" question={<>Will she <span style={{color: YELLOW}}>open it?</span> 👇</>} />
  </>),
};


/** запись камеры: зернисто, но лицо бородача видно чётко. zoom 0..1 — наезд на лицо */
const FACE_PT: [number, number] = [470, 840];
const CCTVFace: React.FC<{zoom?: number; ring?: boolean}> = ({zoom = 0, ring}) => {
  const f = useCurrentFrame(); const z = 1 + zoom * 2.4;
  return (<AbsoluteFill style={{background: '#22262c'}}>
    <S><rect x="60" y="560" width="960" height="760" rx="50" fill="#1b1c20" stroke={O} strokeWidth="10" /></S>
    <div style={{position: 'absolute', left: 100, top: 600, width: 880, height: 620, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -100, top: -600, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${FACE_PT[0]}px ${FACE_PT[1]}px`, filter: 'grayscale(0.55) contrast(1.15) brightness(0.95)'}}>
        <BG blur={2}><Warehouse /></BG>
        <Night a={0.35} />
        <S><VanSide x={900} y={1230} s={0.75} open={1} /></S>
        <R name="beardman" {...at('ray', FACE_PT[0], FACE_PT[1], 900)} emotion="neutral" eyes="half" seed={70} tilt={-3} idle={0.4} hold={VEST + hBox(...handPt('ray', 'r', -35, 0.85), 0.9)} la={[-35, 0.85]} ra={[35, 0.85]} over front />
        <AbsoluteFill style={{background: 'rgba(70,140,90,.18)', mixBlendMode: 'multiply'}} />
      </div>
      <svg width={880} height={620} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity=".18">{Array.from({length: 40}).map((_, i) => <rect key={i} x="0" y={(i * 16 + f * 3) % 620} width="880" height="3" fill="#fff" />)}</g>
        {Array.from({length: 70}).map((_, i) => <rect key={i} x={rand(i + f * 3) * 880} y={rand(i * 7 + f) * 620} width="3" height="3" fill="#fff" opacity=".35" />)}
        <circle cx="35" cy="35" r="12" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
        <text x="55" y="47" fontFamily="Rubik" fontWeight="800" fontSize="32" fill="#fff">REC · CAM 4 · DOCK 9</text>
        <text x="860" y="600" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">12/19 02:14:{String(7 + (Math.floor(f / 30) % 50)).padStart(2, '0')}</text>
        {ring ? <circle cx={FACE_PT[0] - 100} cy={FACE_PT[1] - 600 + 20} r={zoom > 0.5 ? 210 : 70} fill="none" stroke="#ff3b30" strokeWidth="9" opacity={Math.floor(f / 10) % 2 ? 1 : 0.5} /> : null}
      </svg>
    </div>
  </AbsoluteFill>);
};
const Caption: React.FC<{text: string; sub?: string; from?: number; top?: number}> = ({text, sub, from = 4, top = 360}) => {
  const f = useCurrentFrame(); const k = easeOut(f, from, from + 10, 0, 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * -30}px)`}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '10px 34px', borderRadius: 18, letterSpacing: 3}}>{text}</div>
    {sub ? <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 46, color: YELLOW, marginTop: 14, textShadow: '0 4px 0 #000', background: 'rgba(0,0,0,.6)', padding: '8px 24px', borderRadius: 16, maxWidth: 900, textAlign: 'center', lineHeight: 1.15}}>{sub}</div> : null}
  </div>);
};

/* ================================ ЧАСТЬ 2 ================================ */
/** закрытый склад снаружи, ворота закрываются, Рэй уходит */
const GateOut: React.FC<{d: number; f0?: number}> = ({d}) => {
  const f = useCurrentFrame(); const g = lin(f, 0, 40, 0, 1); const w = walkAt(f, 4, d, 560, 300, 900, 0.4);
  return (<Camera dur={d} zoom={[1, 1.05]}>
    <BG><WarehouseExt /></BG>
    <R name="ray_clean_coat" x={w.x} y={1780} h={900} walk={w.walk} flip emotion="sad" eyes="half" seed={60} />
    <S>{Array.from({length: 9}).map((_, i) => <rect key={i} x={1080 - g * 640 + i * 70} y="1080" width="14" height="720" fill="#9aa3ad" stroke={O} strokeWidth="4" />)}
      <rect x={1080 - g * 640} y="1100" width="640" height="16" fill="#9aa3ad" stroke={O} strokeWidth="4" /><rect x={1080 - g * 640} y="1500" width="640" height="16" fill="#9aa3ad" stroke={O} strokeWidth="4" /></S>
    <Flurry a={0.4} />
  </Camera>);
};
const SHOT_B: Record<string, React.FC<SP>> = {
  c: ({d}) => <Freeze frame={56}><DanaFindsBow d={120} /></Freeze>,
  2: ({d}) => <TitleCard d={d} label="EPISODE 5 · PART 2"><Plaque text="Missed Part 1? ▶ Watch it first" /></TitleCard>,
  /* бант, открытка, миксер */
  16: ({d}) => {
    const f = useCurrentFrame(); const bow = lin(f, 14, 34, 1, 0); const light = lin(f, 0, 6, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.12]} origin="50% 60%">
      <KitchenNight blur={8} dark={0.6 - light * 0.3} />
      <TableFront y={1500} />
      <S><Mixer x={540} y={1500} s={1.25} clean={1} bow={bow} /><TicketRedeemed x={210} y={1640} s={0.7} rot={8} />
        <LilyCard x={lin(f, 34, 50, 820, 860)} y={lin(f, 34, 50, 1600, 1560)} s={0.55} rot={lin(f, 34, 50, -6, 6)} /></S>
      <Lamp x={540} y={1100} a={0.4 * light} />
      {f > 30 ? <Sparkles x={540} y={1200} r={380} n={10} /> : null}
    </Camera>);
  },
  /* Дана: «He was buying it BACK» */
  17: ({d}) => {
    const [l] = useLines(17); const f = useCurrentFrame(); const back = ww(l, /^BACK/i);
    const up = lin(f, 4, 12, 0, 1) * lin(f, back + 10, back + 22, 1, 0); const ra = armMix(up, [0, 1], [151, 0.47]);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <KitchenNight blur={8} dark={0.3} /><Lamp x={540} y={900} a={0.3} />
      <R name="dana_coat" {...at('dana', 540, 820, 3000)} emotion={f < back ? 'raised' : 'sad'} eyes={f < back ? 'wide' : 'open'} face={f < back ? 'shock' : 'frown'} seed={20} tilt={-4} ra={ra} over="r" front={up > 0.5 ? 'r' : undefined} />
      {f > back - 10 ? <Tears x={455} y={860} f={f} gap={170} /> : null}
    </Camera><Words ls={[l]} bubble={{y: 1480}} /></>);
  },
  /* Рэй поднимает голову — бритый */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame(); const up = easeOut(f, 4, 20, 24, 0);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={4} dark={0.3} /><Lamp x={420} y={1100} a={0.3} />
      <R name="ray_clean" x={280} y={2000} h={1700} emotion="raised" eyes={up > 10 ? 'closed' : 'open'} seed={21} tilt={up} la={[-40, 0.7]} ra={[40, 0.7]} over />
      <TableFront y={1460} x0={-40} x1={640} />
      <TableGift x={360} y={1460} s={0.5} bow={0} />
      <R name="dana_coat" x={840} y={2040} h={1800} talk={talk(l)} emotion="raised" eyes="wide" face="shock" seed={22} tilt={-6} />
    </Camera><Words ls={[l]} subsY={1400} /></>);
  },
  /* «The whisk was missing» */
  19: ({d}) => {
    const [l] = useLines(19); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={8} dark={0.3} /><Lamp x={540} y={900} a={0.25} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="worried" eyes="open" seed={23} tilt={-6 + Math.sin(f / 10) * 2} la={armMix(lin(f, 2, 10, 0, 1), [0, 1], [165.5 + Math.sin(f / 2.5) * 3, 0.78])} over="l" front="l" />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* чемодан */
  20: ({d}) => {
    const [l] = useLines(20);
    return (<><Camera dur={d} zoom={[1, 1.25]} origin="70% 80%">
      <KitchenNight blur={3} dark={0.35} />
      <R name="dana_coat" x={560} y={2060} h={1900} emotion="sad" eyes="half" seed={24} tilt={-4} />
      <S><Suitcase x={880} y={2010} s={1} handle={1} /></S>
    </Camera><Words ls={[l]} /></>);
  },
  /* «Why?» */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.04, 1.08]}>
      <KitchenNight blur={8} dark={0.3} />
      <R name="dana_coat" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="sad" eyes="open" seed={25} tilt={4} />
      <Tears x={455} y={860} f={f} gap={170} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Because you're a champion» */
  22: ({d}) => {
    const [l] = useLines(22);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenNight blur={8} dark={0.3} /><Lamp x={540} y={900} a={0.2} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="sad" eyes="open" seed={26} tilt={3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «You shaved» / «Figured I'd stop scaring people» */
  23: ({d}) => {
    const [ld, lr] = useLines(23); const f = useCurrentFrame();
    const la: [number, number] = [lin(f, 0, 14, 0, 30), 1];
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={4} dark={0.25} /><Lamp x={540} y={1100} a={0.3} />
      <R name="ray_clean" x={230} y={2040} h={1800} talk={talk(lr)} emotion="raised" eyes="open" face={lr && f > lr.from ? 'smile' : 'rest'} seed={27} tilt={5} />
      <R name="dana_coat" x={820} y={2040} h={1800} talk={talk(ld)} emotion="sad" eyes="open" face="smile" seed={28} tilt={-6} la={la} over="l" />
      <TableFront y={1560} x0={300} x1={760} />
      <S><Mixer x={540} y={1560} s={0.6} clean={1} /></S>
      <Tears x={740} y={860} f={f} gap={110} />
    </Camera><Words ls={[ld, lr]} subsY={1450} /></>);
  },

  /* крупно: Дана берёт Рэя за руку */
  '23h': ({d}) => {
    const f = useCurrentFrame(); const dx = easeOut(f, 4, 26, 520, -170);
    return (<Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={10} dark={0.25} /><Lamp x={540} y={1100} a={0.35} />
      <S>
        <rect x="-40" y="1300" width="1160" height="700" fill="#a7825a" stroke={O} strokeWidth="8" />
        <BigHand x={300} y={1520} s={0.95} rot={80} skin="#e2b391" />
        <rect x="-60" y="1420" width="160" height="240" fill="#f5f4f0" stroke={O} strokeWidth="8" transform="rotate(-10 20 1540)" />
        <g transform={`translate(${dx},0)`}>
          <BigHand x={700} y={1470} s={0.85} rot={-95} flip skin="#f7d3ba" palm={false} />
          <rect x="980" y="1330" width="200" height="260" fill="#7e3533" stroke={O} strokeWidth="8" transform="rotate(8 1080 1460)" />
          <rect x="960" y="1330" width="40" height="260" fill="#efe4cf" stroke={O} strokeWidth="6" transform="rotate(8 1080 1460)" />
        </g>
      </S>
      {f > 28 ? <Sparkles x={560} y={1450} r={260} n={6} /> : null}
    </Camera>);
  },
  /* SMS маме */
  24: ({d}) => (
    <Camera dur={d} zoom={[1, 1.04]}>
      <AbsoluteFill style={{background: '#2b241e'}} />
      <PhoneChat title="Mom ❤️" msgs={[{text: 'Leaving at 6 to\nget you two 🚗❤️', at: 4}, {me: true, text: "Don't come. Not yet.", at: 76}]} typing={useCurrentFrame() < 76 ? "Don't come. Not yet." : undefined} typedFrom={26} />
    </Camera>
  ),
  /* Дана катит чемодан обратно */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame(); const w = walkAt(f, 0, d - 20, 640, 1250, 1800, 0.36);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenNight blur={3} dark={0.3} />
      <R name="ray_clean" x={250} y={2040} h={1800} emotion="raised" eyes="half" face="smile" seed={29} tilt={6} />
      <R name="dana_coat" x={w.x} y={2040} h={1800} walk={w.walk} emotion="neutral" eyes="half" face="smile" seed={30} />
      <S><Suitcase x={w.x + 280} y={2000} s={0.85} handle={1} /></S>
    </Camera><Words ls={[l]} /></>);
  },
  /* утро: Лили у рисунка «My Hero» */
  26: ({d}) => {
    const f = useCurrentFrame(); const up = lin(f, 6, 26, 0, 1) * lin(f, 54, 70, 1, 0);
    const ra: [number, number, boolean] = [-150 * up - 20 * (1 - up), 1, up > 0.5];
    return (<Camera dur={d} zoom={[1.15, 1.25]} origin="70% 55%">
      <BG blur={1}><Kitchen table={false} fridgeArt="crossed" /></BG><Dawn />
      <R name="lily_pj" x={700} y={1900} h={1300} emotion="worried" eyes="open" seed={31} tilt={-6} ra={ra} over="r" hold={up > 0.3 ? hPen(...handPt('lily', 'r', -150, 1), 160) : ''} />
    </Camera>);
  },
  /* улица: Рэй выходит с мусором, Дана в дверях, Паттерсон смотрит из окна напротив */
  '27a': ({d}) => {
    const [ld, lr] = useLines('27a'); const f = useCurrentFrame(); const w = walkAt(f, 6, d - 10, 420, 620, 1500, 0.4);
    const bino = f > 30;
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="80% 40%">
      <BG blur={2}><StreetDay plowed={1} /></BG>
      <S>
        <rect x="-40" y="560" width="440" height="980" fill="#b9a07e" stroke={O} strokeWidth="9" />
        <rect x="80" y="840" width="220" height="700" fill="#2a2018" stroke={O} strokeWidth="9" />
        <rect x="800" y="470" width="240" height="280" fill="#ffe0a0" stroke={O} strokeWidth="10" />
      </S>
      <Clip c="inset(470px 40px 1170px 800px)">
        <R name="patterson" {...at('patterson', 920, 580, 480)} emotion="raised" eyes="wide" seed={52} {...(bino ? BINO_ARMS : {})} />
      </Clip>
      <S><rect x="800" y="470" width="240" height="280" fill="none" stroke={O} strokeWidth="10" /></S>
      <R name="dana" x={190} y={1900} h={1350} talk={talk(ld)} emotion="neutral" eyes="half" face="smile" seed={53} ra={[-162 + Math.sin(f / 3) * 10, 1, true]} over="r" front="r" />
      <R name="ray_clean_coat" x={w.x} y={1990} h={1500} walk={w.walk} talk={talk(lr)} emotion="raised" face="smile" seed={54} ra={[-12, 1]} front="r" hold={svgStr(<g transform={`translate(${handPt('ray', 'r', -12, 1).join(',')})`}><path d="M-22 0 Q-30 50 -20 70 H20 Q30 50 22 0 Z" fill="#222" stroke={O} strokeWidth="2.5" /><path d="M-6 -2 q6 -12 12 0" fill="none" stroke="#222" strokeWidth="3" /></g>)} />
      <Flurry a={0.25} />
    </Camera><Words ls={[ld, lr]} subsY={1500} /></>);
  },
  /* Паттерсон в окне */
  27: ({d}) => {
    const [l] = useLines(27); const f = useCurrentFrame(); const oh = ww(l, /Oh\./);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><NeighborWall /></BG>
      <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}>
        <AbsoluteFill style={{background: '#ffe0a0'}} />
        <R name="patterson" {...at('patterson', 540, 790, 900)} talk={talk(l)} emotion={f < oh ? 'raised' : 'neutral'} eyes={f < oh ? 'wide' : 'half'} face={f < oh ? 'smile' : 'frown'} seed={32} tilt={f < oh ? 0 : -4}
          {...(f < oh - 4 ? BINO_ARMS : {})} />
      </Clip>
      <S><NeighborWindowFrame /></S>
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },

  /* утро: Рэй в чистой футболке заходит на кухню, видит окно */
  '28a': ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, 44, 1300, 720, 1800, 0.4); const look = f > 50;
    return (<Camera dur={d} zoom={look ? [1, 1.18] : [1, 1.04]} origin="20% 40%">
      <BG blur={1}><Kitchen table={false} fridgeArt="crossed" /></BG>
      <S>
        <rect x="40" y="560" width="380" height="460" fill="#5e4a3a" stroke={O} strokeWidth="10" />
        <rect x="60" y="580" width="340" height="420" fill="#cfdbe8" />
        <rect x="60" y="580" width="340" height="420" fill="#fff" opacity=".6" />
        <text x="230" y="900" textAnchor="middle" fontFamily="PatrickHand" fontSize="300" fill="#0b1020" opacity=".5">3</text>
        <rect x="224" y="580" width="12" height="420" fill="#5e4a3a" />
      </S>
      <Dawn />
      <R name="ray_clean" x={w.x} y={2060} h={1800} walk={w.walk} flip={look} emotion={look ? 'raised' : 'neutral'} eyes={look ? 'wide' : 'half'} face={look ? 'rest' : 'smile'} seed={51} tilt={look ? -6 : 0} />
    </Camera>);
  },
  /* иней «3» */
  28: ({d}) => {
    const [l] = useLines(28); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <S><NightYardLeaving suvX={3000} /></S><Dawn />
      <S><FrostWindow wipe={1.25} cx={640} cy={1000} /></S>
      <S><FrostDigit text="3" x={640} y={1000} k={1} /></S>
      <R name="ray_clean" {...at('ray', 220, 1200, 2200)} emotion="angry" eyes="half" seed={33} tilt={-4} />
    </Camera>
    <Badge text={DEBT('$5,112', 3)} from={10} top={250} />
    <Words ls={[l]} bubble={{y: 460}} /></>);
  },

  /* флешбэк: прошлой ночью Карл достаёт жилет из шкафчика Рэя */
  f1: ({d}) => {
    const f = useCurrentFrame(); const open = easeOut(f, 8, 24, 0, 1); const take = f > 34;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={1}><Lockers /></BG>
      <S><rect x="232" y="480" width="200" height="34" fill="#fbfaf5" stroke={O} strokeWidth="4" /><text x="332" y="506" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="24" fill="#333">R. KOWALSKI</text>
        <g style={{transformOrigin: '232px 300px', transform: `scaleX(${1 - open * 1.6})`}}><rect x="232" y="300" width="200" height="1100" fill="#6d7f93" stroke={O} strokeWidth="8" /></g>
        {open > 0.5 && !take ? <g transform="translate(332,760)"><path d="M-60 0 Q0 -14 60 0 L74 220 Q0 236 -74 220 Z" fill="#d4ff3a" stroke={O} strokeWidth="6" /><text x="0" y="120" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#1d2a10">KOWALSKI</text></g> : null}
      </S>
      <Night a={0.45} />
      <R name="carl" x={680} y={2040} h={1750} emotion="angry" eyes="half" face="smile" seed={60} tilt={-6} {...carlFree(take ? [-20, 0.9] : [lin(f, 10, 30, 0, -60), 1], take ? hVest(...handPt('carl', 'l', -20, 0.9)) : '')} />
    </Camera><Sepia /><Caption text="LAST NIGHT · 2:14 AM" sub="Carl takes RAY'S vest from his locker" /></>);
  },
  /* флешбэк: бородач в жилете KOWALSKI грузит ТВ, Карл показывает на камеру */
  f2: ({d}) => {
    const [l] = useLines('f2'); const f = useCurrentFrame(); const t0 = ww(l, /^camera/i); const turn = f > t0;
    return (<><Camera dur={d} zoom={[1, 1.1]} origin="40% 40%">
      <BG blur={2}><Warehouse /></BG><Night a={0.5} />
      <S><VanSide x={980} y={1800} s={0.9} open={1} />
        <g transform="translate(120,330)"><rect x="-50" y="-30" width="100" height="60" rx="10" fill="#cfd3d8" stroke={O} strokeWidth="6" /><circle cx="40" cy="0" r="18" fill="#222" stroke={O} strokeWidth="4" /><circle cx="-30" cy="-12" r="7" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.3} /></g></S>
      <R name="beardman" x={430} y={2040} h={1750} emotion="neutral" eyes={turn ? 'open' : 'half'} seed={61} tilt={turn ? -8 : 2} hold={VEST + hBox(...handPt('ray', 'r', 35, 0.85), 0.9)} la={[-35, 0.85]} ra={[35, 0.85]} over front />
      <R name="carl" x={880} y={2040} h={1650} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={62} tilt={-4} {...carlFree(turn ? [lin(f, t0, t0 + 2, 0, 172), 1] : 0)} />
    </Camera><Sepia /><Words ls={[l]} subsY={1500} />
      <Caption text="THE SETUP" sub="A fake “Ray” in Ray's vest — right in front of the camera" from={2} />
    </>);
  },
  /* пятница, ночная смена: Рэй идёт к складу */
  w0: ({d}) => {
    const [l] = useLines('w0'); const f = useCurrentFrame(); const w = walkAt(f, 0, d, 120, 560, 1100, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><WarehouseExt /></BG>
      <R name="ray_clean_coat" x={w.x} y={1880} h={1100} walk={w.walk} emotion="neutral" eyes="half" seed={63} />
      <Flurry a={0.4} />
    </Camera><Caption text="FRIDAY · 10 PM" sub="Night shift" /><Words ls={[l]} bubble={{y: 1250}} /></>);
  },
  /* склад: Митч не узнаёт */
  29: ({d}) => {
    const [l] = useLines(29); const f = useCurrentFrame(); const w = walkAt(f, 0, 30, 0, 280, 1700, 0.4); const t0 = l ? l.from : 10;
    const can = f > t0 ? lin(f, t0, t0 + 12, 0, 1) : 0;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><Warehouse /></BG>
      <R name="ray_clean" x={w.x} y={2040} h={1700} walk={w.walk} emotion="raised" eyes="half" face="smile" seed={34} hold={VEST} />
      <R name="mitch" x={820} y={2000} h={1600} talk={talk(l)} emotion="raised" eyes="wide" face={f < t0 + 30 ? 'shock' : 'smile'} seed={35} hide={['acc-can']} tilt={-6} />
      {can > 0 ? <S><g transform={`translate(${940 + can * 30},${1420 + can * can * 560}) rotate(${can * 260})`}><rect x="-22" y="-40" width="44" height="80" rx="8" fill="#2f9a46" stroke={O} strokeWidth="5" /><text y="8" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="18" fill="#fff">VOLT</text></g></S> : null}
    </Camera><Words ls={[l]} subsY={1400} /></>);
  },
  /* Карл: паллет четырнадцать */
  30: ({d}) => {
    const [l] = useLines(30);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Warehouse /></BG>
      <R name="ray_clean" x={230} y={2060} h={1750} emotion="worried" eyes="open" seed={36} hold={VEST} />
      <R name="carl" x={820} y={2040} h={1750} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={37} tilt={-4} {...carlFree([-38, 0.9], hTablet(...handPt('carl', 'l', -38, 0.9), -10, 1))} />
    </Camera><Words ls={[l]} subsY={1400} /></>);
  },
  /* запись камеры + «You're done» */
  31: ({d}) => {
    const [l] = useLines(31); const f = useCurrentFrame(); const c = ww(l, /^Badge/);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.04]}><CCTVFace zoom={0} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}>
        <BG blur={8}><Warehouse /></BG>
        <R name="carl" {...at('carl', 540, 860, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={38} tilt={-5} {...carlFree(0)} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* Митч заступается — Карл обрывает */
  32: ({d}) => {
    const [lm, lc] = useLines(32); const c = lc ? lc.from - 3 : d;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}>
        <BG blur={8}><Warehouse /></BG>
        <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(lm)} emotion="worried" eyes="open" seed={39} hide={['acc-can']} tilt={4} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <BG blur={8}><Warehouse /></BG>
        <R name="carl" {...at('carl', 540, 860, 3000)} talk={talk(lc ? {...lc, from: lc.from - c} : undefined)} emotion="neutral" eyes="half" face="smile" seed={40} tilt={8} {...carlFree(0)} />
      </Camera></Seg>
      <Words ls={[lm]} subsY={1500} />{lc ? <Words ls={[lc]} subsY={1500} /> : null}
    </>);
  },
  /* Митч отступает */
  33: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1.06, 1]}>
      <BG blur={6}><Warehouse /></BG>
      <R name="mitch" {...at('mitch', 540, lin(f, 0, d, 860, 930), lin(f, 0, d, 2900, 2500))} emotion="worried" eyes={f > d * 0.5 ? 'half' : 'wide'} face={f > d * 0.5 ? 'frown' : 'shock'} seed={41} hide={['acc-can']} tilt={lin(f, 0, d, 0, -10)}
        la={armMix(easeOut(f, 0, 8, 0, 1), [0, 1], [132, 0.72])} ra={armMix(easeOut(f, 0, 8, 0, 1), [0, 1], [-132, 0.72])} over front />
    </Camera>);
  },
  /* наезд на запись: борода → Рэй трогает подбородок */
  34: ({d}) => {
    const [l] = useLines(34); const f = useCurrentFrame(); const c = ww(l, /^(\.\.\.)?I$/); const z = easeOut(f, 6, Math.min(c - 10, 110), 0, 1);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.03]}><CCTVFace zoom={z} ring={z > 0.6} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}>
        <BG blur={8}><Warehouse /></BG>
        <R name="ray_clean" {...at('ray', 540, 860, 3000)} emotion={f < c + 90 ? 'raised' : 'angry'} eyes="half" face={f < c + 90 ? 'rest' : 'smile'} seed={42} tilt={-4} hold={VEST} ra={armMix(lin(f, c + 2, c + 12, 0, 1), [0, 1], [144 + Math.sin(f / 3) * 5, 0.36])} over="r" front="r" />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 340}} />
      {f > c ? <Sequence from={c}><Caption text="TAPE: BEARD · 2:14 AM" sub="But Ray shaved at midnight — it's NOT him" top={1500} /></Sequence> : null}
    </>);
  },
  /* бейдж */
  35: ({d}) => {
    const f = useCurrentFrame(); const ra: [number, number] = [lin(f, 0, 14, -10, -62), 1];
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Warehouse /></BG>
      <R name="ray_clean" x={260} y={2060} h={1750} emotion="sad" eyes="half" seed={43} hold={VEST + (f < 30 ? hBadge(...handPt('ray', 'r', ra[0], ra[1]), 0) : '')} ra={ra} front="r" />
      <R name="carl" x={820} y={2040} h={1750} emotion="neutral" eyes="half" face="smile" seed={44} tilt={-4}
        {...carlFree([-38, 0.9], hTablet(...handPt('carl', 'l', -38, 0.9), -10, 1) + (f >= 30 ? hBadge(handPt('carl', 'l', -38, 0.9)[0], handPt('carl', 'l', -38, 0.9)[1] - 6, 10) : ''))} />
    </Camera>
    {f > 26 ? <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 170, color: '#e23b3b', border: '14px solid #e23b3b', borderRadius: 26, padding: '0 40px', transform: `rotate(-12deg) scale(${easeOut(f, 26, 32, 2.2, 1)})`, background: 'rgba(255,255,255,.85)', letterSpacing: 8}}>FIRED</div>
    </div> : null}</>);
  },
  /* снаружи: ворота, SMS Винса */
  36: ({d}) => {
    const c = 76; const f = useCurrentFrame();
    return (<>
      <Seg a={0} b={c}><GateOut d={c} /><Caption text="OUT OF A JOB" sub="Carl framed him. Ray walks out of Northstar" from={4} /></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.04]} shake={f < c + 8 ? 4 : 0}><AbsoluteFill style={{background: '#10141f'}} />
        <PhoneChat title="Unknown" dark msgs={[{text: '3 days, Ray.\nTick tock. 🕒', at: 6}]} /></Camera></Seg>
      <Badge text={DEBT('$5,112', 3, 'NO JOB')} from={c + 16} top={250} />
    </>);
  },
  pause: ({d}) => <PauseScene d={d} />,
  end: ({d}) => (<>
    <Freeze frame={40}><GateOut d={120} /></Freeze>
    <EndCard from={0} next={6} like question={<>Can he <span style={{color: YELLOW}}>prove it?</span> 👇</>} />
  </>),
};

/* ===================================== ПАУЗА ===================================== */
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
  const tap = ww(l, /^(double|tap)/i); const like = part === 'a' ? wf(l, wordIdx(l, /^like[,.!]?$/i, true)) : tap + 20; const go = ww(l, /^Go/);
  const rise = easeOut(f, 6, 20, 1, 0);
  const ra: [number, number, boolean] | [number, number] = f < tap - 4 ? [-150 + Math.sin(f / 3) * 14, 1, true] : f < like + 20 ? [-58, 1.05] : [-20, 0.9];
  return (<>
    <AbsoluteFill style={{filter: `grayscale(${dim * 0.85}) brightness(${1 - dim * 0.45}) blur(${dim * 6}px)`}}>
      {part === 'a' ? <Freeze frame={60}><DanaFindsBow d={120} /></Freeze> : <Freeze frame={40}><GateOut d={120} /></Freeze>}
    </AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', opacity: dim * (Math.floor(f / 15) % 2 === 0 || f > 30 ? 1 : 0.35)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#fff', background: 'rgba(0,0,0,.55)', border: '6px solid #fff', borderRadius: 24, padding: '10px 40px', letterSpacing: 6}}>⏸ PAUSED</div>
    </div>
    <AbsoluteFill style={{transform: `translateY(${rise * 1100}px)`}}>
      <R name={part === 'a' ? 'ray_clean' : 'ray_clean_coat'} {...at('ray', 540, 900, 2700)} talk={talk(l)} emotion={f < tap ? 'worried' : 'raised'} eyes={f < tap ? 'wide' : 'open'} face={f > like ? 'smile' : undefined} seed={95} tilt={Math.sin(f / 9) * 3}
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
  1: [[0, 'engine', 0.6], [0, 'wind', 0.3]], 2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]], 3: [[0, 'creak', 0.3], [10, 'paper', 0.4]],
  4: [[0, 'paper', 0.5], [8, 'clink', 0.4]], 5: [[0, 'clink', 0.4], [40, 'clink', 0.35], [90, 'paper', 0.3], [150, 'clink', 0.35]], 6: [[6, 'pop', 0.5]],
  7: [[0, 'water', 0.3]], '9b': [[0, 'water', 0.5], [50, 'pop', 0.4]], 8: [[0, 'water', 0.4], [10, 'paper', 0.3]], 9: [[0, 'pop', 0.4]], 10: [[0, 'tick', 0.5]], 11: [[0, 'tick', 0.4], [0, 'wind', 0.2]],
  12: [[0, 'keys', 0.6], [6, 'creak', 0.5]], 13: [[0, 'paper', 0.4], [60, 'whoosh', 0.2]], 14: [[0, 'heart', 0.5]],
  pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};
const SFX_B: Record<string, Cue[]> = {
  c: [[0, 'heart', 0.5]], '23h': [[0, 'heart', 0.4]], '28a': [[0, 'creak', 0.3], [50, 'heart', 0.5]], '27a': [[0, 'creak', 0.4], [0, 'wind', 0.2]],
  f1: [[0, 'whoosh', 0.5], [8, 'creak', 0.5], [0, 'drone', 0.4]], f2: [[0, 'forklift', 0.3], [48, 'beep', 0.4]], w0: [[0, 'wind', 0.35], [0, 'whoosh', 0.4]], 2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]], 16: [[0, 'click', 0.5], [14, 'paper', 0.6], [32, 'pop', 0.5]],
  18: [[0, 'creak', 0.3]], 20: [[0, 'heart', 0.4]], 24: [[0, 'buzz', 0.5], [26, 'click', 0.3], [76, 'whoosh', 0.5]], 25: [[0, 'creak', 0.3]],
  26: [[0, 'pop', 0.2]], 27: [[0, 'creak', 0.3]], 28: [[0, 'wind', 0.3], [0, 'drone', 0.4]], 29: [[0, 'forklift', 0.3]], 30: [[0, 'hum', 0.3]],
  31: [[0, 'beep', 0.4]], 33: [[0, 'hum', 0.3]], 34: [[0, 'beep', 0.4], [60, 'heart', 0.5]], 35: [[24, 'click', 0.7]],
  36: [[0, 'slam', 0.6], [76, 'buzz', 0.6]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const Episode: React.FC<{part: 'a' | 'b'}> = ({part}) => {
  const {data, pub} = PARTS[part];
  const SHOT = part === 'a' ? SHOT_A : SHOT_B; const SFX = part === 'a' ? SFX_A : SFX_B;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const m0 = part === 'a' ? fromOf('3') : fromOf('16');
  const tense = part === 'a' ? fromOf('12') : fromOf('28');
  const pauseFrom = data.shots.find((s) => s.shot === 'pause')?.from ?? T;
  const titleId = '2';
  const night = part === 'a' ? ['1', '3', '4', '5', '6', '10', '11', '12', '13', '14', 'pause', 'end'] : ['c', '16', '17', '18', '19', '20', '21', '22', '23', '23h', '25', 'f1', 'f2', 'w0', '36', 'pause', 'end'];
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
        {m0 > 0 ? <Sequence from={0} durationInFrames={m0}><Audio src={staticFile('sfx/drone.wav')} volume={0.25} loop /></Sequence> : null}
        <Sequence from={m0} durationInFrames={tense - m0 + 10}>
          <Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f + m0) ? 0.08 : 0.18) * interpolate(f, [0, 30, tense - m0 - 20, tense - m0], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
        <Sequence from={tense} durationInFrames={pauseFrom - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence>
      </AbsoluteFill>
    </PartCtx.Provider>
  );
};
export const Ep05A: React.FC = () => <Episode part="a" />;
export const Ep05B: React.FC = () => <Episode part="b" />;
