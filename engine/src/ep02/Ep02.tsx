import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import data from '../data/ep02.json';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen, Street, Snow, CanSvg} from '../ep01/sets';
import {RoadFront, ConvertibleFront, TruckFront, BigHand, InsertBG} from '../ep01/props';
import {Thought, Subs, SfxWord, BigText, Flash, Fade, Shards, TitleCard, EndCard} from '../ep01/overlays';
import {S, Night, Dawn, Warehouse, Pallet, CarryBox, Van, Forklift, CarlOffice, CCTVFeed, Lockers, LockerOpen, GrantOffice, Sepia,
  PickupFront, PickupDoor, VestHook, RigOverlay, VestOn, Manifest, Logbook, PhoneCam, DamagedBin, FoodOnTable, Bunny, Blanket, Drops, BeerCanHand} from './sets';

type Line = {line: string; shot: number; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number; start: number; end: number; from: number; frames: number};
const FPS = 30;
const SHOTS = data.shots as ShotD[];
const LINES = data.lines as Line[];
export const EP02_FRAMES = Math.round(data.duration * FPS);

type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const shotLines = (n: number): L[] => {
  const s = SHOTS.find((x) => x.shot === n)!;
  return LINES.filter((l) => l.shot === n).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({x: cx, y: cy + (h * (490 - (FACE_Y[name] ?? 110))) / 520, h});
/** точка рига (u,v в координатах 360×520) на экране */
const rp = (p: {x: number; y: number; h: number}, u: number, v: number) => ({x: p.x - (p.h * 360) / 1040 + (u * p.h) / 520, y: p.y - (p.h * 490) / 520 + (v * p.h) / 520});

const Words: React.FC<{ls: L[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l) => l && !l.missing).map((l) => l.thought
    ? <Thought key={l.name} text={l.text} from={l.from} to={l.to} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
/** Рэй в рабочем жилете */
const RayV: React.FC<Omit<RigProps, 'name'>> = (p) => (<><Rig {...p} name="ray" /><RigOverlay x={p.x} y={p.y} h={p.h} flip={p.flip}><VestOn /></RigOverlay></>);
const O = '#262421';
const Win: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{clipPath: 'inset(560px 260px 840px 260px)'}}><AbsoluteFill style={{background: '#ffe7a8'}} />{children}</AbsoluteFill>
    <S><rect x="250" y="550" width="580" height="540" fill="none" stroke="#e9e2d2" strokeWidth="26" /><rect x="250" y="550" width="580" height="540" fill="none" stroke={O} strokeWidth="8" /><path d="M240 540 h600 v40 h-600z" fill="#f3f6f9" /></S>
  </AbsoluteFill>
);
const TableFront: React.FC<{y?: number}> = ({y = 1480}) => (
  <S><rect x="-40" y={y} width="1160" height="70" fill="#a7825a" stroke={O} strokeWidth="9" /><rect x="-40" y={y + 70} width="1160" height={1920 - y} fill="#6e5440" /></S>
);
/** подкадр внутри шота со своим отсчётом кадров */
const Seg: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => (
  <Sequence from={a} durationInFrames={Math.max(1, b - a)} layout="none">{children}</Sequence>
);
const Badge: React.FC<{text: React.ReactNode; from?: number}> = ({text, from = 0}) => {
  const f = useCurrentFrame(); const k = tween(f, from, from + 8, 0, 1);
  return (
    <div style={{position: 'absolute', left: 40, top: 60, transform: `scale(${k})`, transformOrigin: 'left top', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#111', background: YELLOW, border: '7px solid #000', borderRadius: 18, padding: '6px 24px', boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>{text}</div>
  );
};
/** Бумажный пакет с продуктами */
const PaperBag: React.FC<{x: number; y: number; n: number}> = ({x, y, n}) => (
  <g transform={`translate(${x},${y})`}>
    {['#c23b3b', '#ffd23f', '#3f8f4a', '#e86d12'].slice(0, n).map((c, i) => <rect key={i} x={-120 + i * 60} y={-430 + (i % 2) * 30} width="70" height="160" rx="8" fill={c} stroke={O} strokeWidth="6" transform={`rotate(${(i - 1.5) * 8})`} />)}
    <path d="M-170 -300 L170 -300 L190 0 L-190 0 Z" fill="#c9a26b" stroke={O} strokeWidth="9" />
    <path d="M-170 -300 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30 l20 30 l20 -30" fill="none" stroke={O} strokeWidth="5" />
  </g>
);

/* ===================================== ШОТЫ ===================================== */
type SP = {d: number};
const SHOT: Record<number, React.FC<SP>> = {
  /* --- пересказ --- */
  1: ({d}) => {
    const [l] = shotLines(1);
    const w = (k: number) => Math.round(l.from + (l.words[k] ?? 0) * FPS);
    const c1 = w(5), c2 = w(9), c3 = w(17);
    return (<>
      <Seg a={0} b={c1}>
        <Camera dur={c1} zoom={[1.0, 1.06]}>
          <BG><RoadFront t={40} /></BG>
          <AbsoluteFill style={{transform: 'scale(1.1)', transformOrigin: '50% 92%'}}>
            <R name="grant" {...at('grant', 400, 1090, 1640)} emotion="raised" face="smile" seed={2} tilt={-3} />
            <ConvertibleFront cx={540} y={1770} />
          </AbsoluteFill>
        </Camera>
      </Seg>
      <Seg a={c1} b={c2}>
        <CrashMini d={c2 - c1} />
      </Seg>
      <Seg a={c2} b={c3}>
        <Camera dur={c3 - c2} zoom={[1, 1.08]}>
          <BG blur={6}><Bathroom /></BG>
          <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...at('ray', 540, 760, 2900)} emotion="worried" eyes="wide" face="shock" seed={19} /></MirrorFrame>
        </Camera>
      </Seg>
      <Seg a={c3} b={d}>
        <Camera dur={d - c3} zoom={[1.02, 1.08]}>
          <BG blur={4}><Kitchen /></BG>
          <R name="dana" {...at('dana', 360, 760, 2500)} emotion="sad" tilt={6} seed={42} />
          <R name="lily" {...at('lily', 770, 1180, 2200)} emotion="worried" seed={43} />
        </Camera>
      </Seg>
      <Words ls={[l]} bubble={{y: 170}} />
      <Fade from={d - 6} to={d} a={0} b={1} />
    </>);
  },
  2: ({d}) => (
    <TitleCard d={d} ep={2}>
      <MissedPlaque />
    </TitleCard>
  ),
  /* --- дом, вечер --- */
  3: ({d}) => (<>
    <Camera dur={d} zoom={[1, 1.12]} origin="56% 38%"><VestHook /><Night a={0.18} /></Camera>
    <Badge text={<>$6,000 · <span style={{color: '#c23b3b'}}>6 DAYS LEFT</span></>} from={4} />
    <Words ls={shotLines(3)} bubble={{y: 1430}} />
  </>),
  4: ({d}) => {
    const [l] = shotLines(4);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Kitchen /></BG><Night a={0.25} />
      <R name="dana" {...at('dana', 560, 760, 2500)} talk={talk(l)} emotion="angry" eyes="half" flip seed={4} tilt={-4} />
    </Camera><Words ls={[l]} /></>);
  },
  5: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, 7, 0.25, 1);
    return (<>
      <Camera dur={d} zoom={[1.05, 1.0]} shake={f > 6 && f < 16 ? 24 : 0}>
        <S>
          <rect width="1080" height="1920" fill="#b9a88a" />
          <rect x="250" y="360" width="580" height="1240" fill="#2a2018" stroke={O} strokeWidth="12" />
          <g transform={`translate(260,0) scale(${k},1)`}><rect x="0" y="370" width="560" height="1220" fill="#7a3f36" stroke={O} strokeWidth="10" /><circle cx="500" cy="1000" r="22" fill="#d1b45a" stroke={O} strokeWidth="5" /></g>
          <rect y="1600" width="1080" height="320" fill="#7b6a58" />
        </S>
        <Night a={0.25} />
      </Camera>
      <SfxWord text="SLAM!" at={6} x={540} y={700} size={170} color="#ff5a3c" />
    </>);
  },
  6: ({d}) => {
    const [l] = shotLines(6); const f = useCurrentFrame(); const peek = tween(f, 0, 14, 260, 0);
    const p = at('lily', 700 + peek, 900, 2500);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Kitchen /></BG><Night a={0.22} />
      <R name="lily" {...p} talk={talk(l)} emotion="worried" tilt={-8} seed={6} />
      <S><g transform={`translate(${rp(p, 175, 395).x},${rp(p, 175, 395).y})`}><Bunny x={0} y={0} s={1.6} rot={-8} /></g>
        <rect x="0" y="0" width="470" height="1920" fill="#8f7d62" stroke={O} strokeWidth="10" /><rect x="0" y="0" width="440" height="1920" fill="#a08c6e" /></S>
    </Camera><Words ls={[l]} /></>);
  },
  7: ({d}) => {
    const [l] = shotLines(7); const f = useCurrentFrame(); const p = at('ray', 540, 760, 2600);
    const v = tween(f, 0, 16, -260, 0);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={5}><Kitchen /></BG><Night a={0.22} />
      <R name="ray" {...p} talk={talk(l)} emotion="neutral" seed={7} />
      <AbsoluteFill style={{transform: `translateY(${v}px)`, opacity: tween(f, 0, 6, 0, 1)}}><RigOverlay x={p.x} y={p.y} h={p.h}><VestOn /></RigOverlay></AbsoluteFill>
    </Camera><Words ls={[l]} /></>);
  },
  8: ({d}) => {
    const [l] = shotLines(8);
    return (<><Camera dur={d} zoom={[1.02, 1.12]}>
      <BG blur={10}><Kitchen /></BG><Night a={0.22} />
      <R name="lily" {...at('lily', 540, 860, 3600)} talk={talk(l)} emotion="worried" tilt={5} seed={8} />
    </Camera><Words ls={[l]} /></>);
  },
  9: ({d}) => {
    const [l] = shotLines(9);
    return (<><Camera dur={d} zoom={[1.0, 1.14]}>
      <BG blur={10}><Kitchen /></BG><Night a={0.22} />
      <RayV {...at('ray', 540, 860, 3600)} talk={talk(l)} emotion="sad" eyes="half" tilt={-4} seed={9} />
    </Camera><Words ls={[l]} /></>);
  },
  10: ({d}) => {
    const ls = shotLines(10); const f = useCurrentFrame(); const lx = tween(f, 0, d * 0.7, 720, 1350);
    const bob = f < d * 0.7 ? -Math.abs(Math.sin(f / 3)) * 14 : 0;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={3}><Kitchen /></BG><Night a={0.22} />
      <R name="lily" x={lx} y={1500 + bob} h={1100} emotion="sad" flip seed={10} />
      <RayV {...at('ray', 280, 900, 2900)} emotion="sad" eyes="half" tilt={6} seed={11} flip />
    </Camera><Words ls={ls} bubble={{y: 160}} /></>);
  },
  /* --- Митч --- */
  11: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, d, 0.55, 1.0);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG><Street side="ours" /></BG><Night a={0.62} />
      <AbsoluteFill style={{transform: `scale(${k}) translateY(${(1 - k) * 500}px)`, transformOrigin: '50% 60%'}}><S><PickupFront /></S></AbsoluteFill>
      <Snow />
    </Camera><SfxWord text="HONK HONK!" at={2} x={540} y={420} size={120} /></>);
  },
  12: ({d}) => {
    const [l] = shotLines(12);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={8}><Street side="ours" /></BG><Night a={0.5} />
      <R name="mitch" {...at('mitch', 540, 960, 2200)} talk={talk(l)} emotion="raised" face="smile" seed={12} tilt={-5} />
      <PickupDoor /><Snow n={40} />
    </Camera><Words ls={[l]} subsY={1460} /></>);
  },
  13: ({d}) => {
    const [l] = shotLines(13); const f = useCurrentFrame(); const k = tween(f, 0, d, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={8}><Street side="ours" /></BG><Night a={0.5} />
      <R name="mitch" {...at('mitch', 480, 960, 2200)} talk={talk(l)} emotion="raised" face="smile" seed={13} tilt={4} />
      <PickupDoor />
      <S><BeerCanHand x={780 + k * 60} y={1560 - k * 160} s={1.4 + k * 0.8} rot={-14} /></S>
    </Camera><Words ls={[l]} subsY={1520} /></>);
  },
  14: ({d}) => {
    const [l] = shotLines(14); const f = useCurrentFrame(); const k = tween(f, 4, d - 4, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <S><rect width="1080" height="1920" fill="#25303d" /><rect x="0" y="300" width="1080" height="700" fill="#3b4a5c" /></S>
      <RayV {...at('ray', 470, 820, 3000)} talk={talk(l)} emotion="neutral" eyes="half" seed={14} />
      <S><BeerCanHand x={700 + k * 520} y={1450} s={3} rot={k * 25} /><BigHand x={560 + k * 420} y={1760} s={1.1} rot={70} /></S>
      <Night a={0.35} />
    </Camera><Words ls={[l]} subsY={1200} /></>);
  },
  15: ({d}) => {
    const [l] = shotLines(15);
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={8}><Street side="ours" /></BG><Night a={0.5} />
      <R name="mitch" {...at('mitch', 540, 960, 2200)} talk={talk(l)} emotion="raised" eyes="wide" face="shock" idle={0.3} seed={15} />
      <PickupDoor />
      <S><g transform="translate(820,1130) rotate(70)"><rect x="-40" y="-90" width="80" height="150" rx="10" fill="#2fa83a" stroke={O} strokeWidth="6" /><path d="M8 -66 L-14 -20 L4 -20 L-8 20 L20 -34 L2 -34 L14 -66 Z" fill="#fff35c" stroke={O} strokeWidth="3" /></g><Drops x={720} y={1150} n={4} /></S>
    </Camera><Words ls={[l]} subsY={1460} /></>);
  },
  16: ({d}) => (<><Camera dur={d} zoom={[1.02, 1.1]}>
    <S><rect width="1080" height="1920" fill="#25303d" /></S>
    <RayV {...at('ray', 540, 860, 3500)} emotion="neutral" face="smile" seed={16} tilt={3} />
    <Night a={0.35} />
  </Camera><Words ls={shotLines(16)} bubble={{y: 180}} /></>),
  17: ({d}) => {
    const [l] = shotLines(17);
    return (<><Camera dur={d} zoom={[1, 1.07]}>
      <BG><Street side="neighbor" /></BG>
      <Win><R name="patterson" {...at('patterson', 540, 830, 1900)} talk={talk(l)} emotion="angry" seed={17} /></Win>
      <Night a={0.45} /><Snow />
    </Camera><Words ls={[l]} /></>);
  },
  /* --- склад --- */
  18: ({d}) => {
    const f = useCurrentFrame(); const fx = tween(f, 0, d, 1400, 300);
    return (<><Camera dur={d} zoom={[1.08, 1.0]}>
      <BG><Warehouse /></BG>
      <S><Pallet x={40} y={1560} s={0.9} /><Pallet x={720} y={1640} s={0.8} rows={2} /><Forklift x={fx} y={1520} s={1.1} flip /></S>
    </Camera></>);
  },
  19: ({d}) => {
    const [l] = shotLines(19); const f = useCurrentFrame(); const look = l && f > l.from + (l.to - l.from) * 0.35;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><Warehouse /></BG>
      <R name="carl" {...at('carl', 560, 760, 2400)} talk={talk(l)} emotion={look ? 'raised' : 'neutral'} eyes="half" seed={19} tilt={look ? 5 : 0} />
    </Camera><Words ls={[l]} /></>);
  },
  20: ({d}) => {
    const [l] = shotLines(20); const f = useCurrentFrame(); const k = tween(f, 0, 14, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={6}><Warehouse /></BG>
      <R name="carl" {...at('carl', 520, 720, 2300)} talk={talk(l)} emotion="angry" eyes="half" seed={20} />
      <S><g transform={`translate(${760 - k * 120},${1700 - k * 260}) rotate(${-14 + k * 8}) scale(1.6)`}>
        <rect x="-110" y="-150" width="220" height="300" rx="12" fill="#a7825a" stroke={O} strokeWidth="8" /><rect x="-90" y="-120" width="180" height="250" fill="#fbfaf5" stroke={O} strokeWidth="4" />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="-70" y1={-80 + i * 40} x2="70" y2={-80 + i * 40} stroke="#999" strokeWidth="5" />)}
      </g></S>
    </Camera><Words ls={[l]} subsY={1260} /></>);
  },
  21: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(21);
    const cyc = (f % 40) / 40; const x = cyc < 0.5 ? tween(cyc, 0, 0.5, 260, 820) : tween(cyc, 0.5, 1, 820, 260);
    const dir = cyc < 0.5; const bob = -Math.abs(Math.sin(f / 3)) * 16;
    const p = {x, y: 1720 + bob, h: 1250};
    return (<><Camera dur={d} zoom={[1, 1.04]} shake={2}>
      <BG blur={3}><Warehouse /></BG>
      <R name="mitch" x={900} y={1640} h={1050} emotion="neutral" face="smile" seed={21} />
      <RayV {...p} emotion="worried" eyes="half" face="grit" flip={!dir} tilt={dir ? 4 : -4} seed={22} />
      <S>{dir ? <CarryBox x={rp(p, 180, 250).x} y={rp(p, 180, 250).y} s={1.1} /> : null}<Drops x={p.x - 40} y={rp(p, 180, 70).y} n={3} c="#bfe8ff" speed={1.4} /></S>
    </Camera><Words ls={ls} bubble={{y: 170}} /></>);
  },
  22: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.0, 1.22]} origin="50% 36%">
      <BG blur={8}><Warehouse /></BG>
      <RayV {...at('ray', 540, 820, 3200)} emotion="angry" eyes={f > 10 ? 'half' : 'open'} seed={23} />
    </Camera><SfxWord text="?" at={14} x={820} y={480} size={160} /></>);
  },
  23: ({d}) => (<><Camera dur={d} zoom={[1, 1.08]}><Manifest /></Camera>
    <BigText lines={[['48 − 40 = 8', YELLOW]]} at={Math.round(d * 0.4)} y={1500} size={150} /></>),
  24: ({d}) => {
    const f = useCurrentFrame(); const close = d * 0.55; const go = tween(f, close + 8, d, 0, 1);
    const n = Math.min(8, Math.floor(f / (close / 8)));
    return (<><Camera dur={d} zoom={[1.0, 1.06]} origin="70% 55%">
      <BG><Warehouse dock9={false} /></BG>
      <S>
        <g transform={`translate(${810},${1180 + go * 300}) scale(${1 - go * 0.5})`} opacity={1 - go * 0.6}><Van x={0} y={0} s={0.9} open={f < close} lights={go > 0 ? 1 : 0} /></g>
        {f < close ? <CarryBox x={tween(f % (close / 8), 0, close / 8, 520, 790)} y={980 + Math.sin((f % (close / 8)) / (close / 8) * Math.PI) * -60} s={0.8} /> : null}
        <text x="790" y="860" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="90" fill={YELLOW} stroke={O} strokeWidth="8" paintOrder="stroke">{n}</text>
      </S>
      <R name="carl" x={420} y={1500} h={1050} emotion="neutral" eyes="half" seed={24} />
      <S><Pallet x={-120} y={1980} s={1.5} rows={3} /></S>
    </Camera></>);
  },
  25: ({d}) => {
    const [l] = shotLines(25); const f = useCurrentFrame();
    return (<><AbsoluteFill style={{filter: 'sepia(0.85) contrast(1.05) brightness(0.95)'}}><Camera dur={d} zoom={[1, 1.06]}>
      <BG><GrantOffice /></BG>
      <R name="grant" {...at('grant', 640, 820, 2500)} talk={talk(l)} emotion="raised" face={l && f > l.to ? 'smile' : 'rest'} seed={25} />
      <Sepia />
    </Camera></AbsoluteFill><Flash at={0} len={8} /><Words ls={[l]} /></>);
  },
  26: ({d}) => (<><Camera dur={d} zoom={[1, 1.1]}>
    <BG blur={9}><Warehouse /></BG>
    <RayV {...at('ray', 540, 1000, 2900)} emotion="angry" eyes="half" seed={26} />
  </Camera>
    <BigText lines={[['8 × $400', '#fff'], ['= $3,200', YELLOW]]} at={8} y={330} size={130} />
    <Words ls={shotLines(26)} bubble={{y: 1500}} /></>),
  27: ({d}) => {
    const f = useCurrentFrame(); const cut = Math.round(d * 0.4);
    return (<>
      <Seg a={0} b={cut}>
        <Camera dur={cut} zoom={[1, 1.08]}>
          <BG blur={4}><Warehouse /></BG>
          <S><rect x="150" y="380" width="780" height="900" fill="#5b5a4f" stroke={O} strokeWidth="14" /></S>
          <AbsoluteFill style={{clipPath: 'inset(395px 165px 655px 165px)'}}>
            <BG><CarlOffice /></BG>
            <R name="carl" {...at('carl', 560, 820, 1900)} emotion="neutral" eyes="half" tilt={12} seed={27} />
            <S><rect x="200" y="1150" width="700" height="200" fill="#7a5c3e" stroke={O} strokeWidth="8" /></S>
          </AbsoluteFill>
          <S><rect x="150" y="380" width="780" height="900" fill="none" stroke={O} strokeWidth="14" /><path d="M170 400 L420 1260" stroke="#fff" strokeWidth="10" opacity=".15" /></S>
        </Camera>
      </Seg>
      <Seg a={cut} b={d}><Camera dur={d - cut} zoom={[1, 1.06]}><LogW d={d - cut} /></Camera></Seg>
      <Words ls={shotLines(27)} bubble={{y: 150}} />
    </>);
  },
  28: ({d}) => {
    const f = useCurrentFrame(); const fl = interpolate(f, [16, 18, 26], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (<Camera dur={d} zoom={[1, 1.03]}><InsertBG c="#1c1c1c" /><PhoneCam flash={fl}><Logbook /></PhoneCam></Camera>);
  },
  29: ({d}) => {
    const [l] = shotLines(29);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={9}><Warehouse /></BG>
      <R name="mitch" {...at('mitch', 600, 820, 3000)} talk={talk(l)} emotion="worried" eyes="wide" tilt={-6} seed={29} />
      <S><BigHand x={150} y={1700} s={1.0} rot={40} skin="#f1c3a4" /></S>
    </Camera><Words ls={[l]} /></>);
  },
  30: ({d}) => {
    const [l] = shotLines(30);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={9}><Warehouse /></BG>
      <RayV {...at('ray', 540, 860, 3300)} talk={talk(l)} emotion="neutral" eyes="half" seed={30} />
    </Camera><Words ls={[l]} /></>);
  },
  31: ({d}) => {
    const [l] = shotLines(31);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={9}><Warehouse /></BG>
      <R name="mitch" {...at('mitch', 540, 860, 3300)} talk={talk(l)} emotion="raised" seed={31} tilt={8} />
    </Camera><Words ls={[l]} /></>);
  },
  32: ({d}) => {
    const [l] = shotLines(32); const f = useCurrentFrame(); const pat = l ? l.to - 4 : 20;
    const b = f > pat && f < pat + 14 ? Math.abs(Math.sin((f - pat) / 2)) * 18 : 0;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={6}><Warehouse /></BG>
      <R name="mitch" x={840} y={1900 + b} h={1750} emotion="raised" face="shock" seed={32} />
      <RayV {...at('ray', 270, 880, 2300)} talk={talk(l)} emotion="neutral" face="smile" seed={33} />
    </Camera><SfxWord text="PAT PAT" at={pat} x={800} y={700} size={90} color="#fff" /><Words ls={[l]} /></>);
  },
  /* --- конец смены --- */
  33: ({d}) => (<><Camera dur={d} zoom={[1, 1.06]}><DamagedBin /></Camera><BigText lines={[['6:00 AM', '#fff']]} at={2} y={260} size={120} /></>),
  34: ({d}) => {
    const [l] = shotLines(34); const f = useCurrentFrame(); const x = tween(f, 0, d, 980, 260);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><Warehouse /></BG>
      <R name="carl" x={x} y={1880 - Math.abs(Math.sin(f / 3)) * 12} h={1700} talk={talk(l)} emotion="raised" eyes="half" seed={34} />
    </Camera><Words ls={[l]} /></>);
  },
  35: ({d}) => {
    const f = useCurrentFrame(); const n = Math.min(4, 1 + Math.floor(f / (d / 5)));
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><Warehouse /></BG>
      <RayV {...at('ray', 400, 860, 2600)} emotion="neutral" face="smile" seed={35} />
      <S><PaperBag x={790} y={1800} n={n} /></S>
    </Camera><Words ls={shotLines(35)} bubble={{y: 170}} /></>);
  },
  /* --- утро --- */
  36: ({d}) => {
    const f = useCurrentFrame(); const x = tween(f, 0, d * 0.75, 1300, 640);
    const bob = f < d * 0.75 ? -Math.abs(Math.sin(f / 3)) * 14 : 0;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={3}><Kitchen /></BG><Dawn />
      <R name="dana" x={x} y={1880 + bob} h={1650} emotion="sad" eyes="half" seed={36} flip />
    </Camera></>);
  },
  37: ({d}) => (<><Camera dur={d} zoom={[1.08, 1.0]}>
    <BG blur={2}><Kitchen table={false} /></BG><Dawn />
    <RayV {...at('ray', 540, 1180, 2500)} eyes="closed" emotion="neutral" tilt={-22} idle={0.4} seed={37} />
    <TableFront y={1440} />
    <S><FoodOnTable y={1470} /></S>
  </Camera><SfxWord text="Zzz" at={10} x={760} y={820} size={110} color="#fff" /></>),
  38: ({d}) => {
    const [l] = shotLines(38); const f = useCurrentFrame(); const x = tween(f, 0, 10, 1200, 700);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Kitchen /></BG><Dawn />
      <R name="dana" {...at('dana', 300, 760, 2400)} emotion="raised" eyes="wide" seed={38} />
      <R name="lily" {...at('lily', x, 1100, 2300)} talk={talk(l)} emotion="raised" face={l && f > l.to ? 'smile' : undefined} seed={39} />
    </Camera><Words ls={[l]} /></>);
  },
  39: ({d}) => (<><Camera dur={d} zoom={[1, 1.1]}>
    <BG blur={9}><Kitchen /></BG><Dawn />
    <R name="dana" {...at('dana', 540, 860, 3300)} emotion="raised" eyes="wide" tilt={-8} seed={40} />
  </Camera><Words ls={shotLines(39)} bubble={{y: 180}} /></>),
  40: ({d}) => {
    const [l] = shotLines(40); const f = useCurrentFrame(); const by = tween(f, 0, d * 0.45, 2000, 1300);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><Kitchen table={false} /></BG><Dawn />
      <R name="dana" {...at('dana', 820, 640, 2300)} talk={talk(l)} emotion="sad" face={l && f > l.to ? 'smile' : undefined} tilt={14} flip seed={41} />
      <RayV {...at('ray', 470, 1180, 2500)} eyes="closed" emotion="neutral" tilt={-22} idle={0.4} seed={37} />
      <S><Blanket y={by} /></S>
      <TableFront y={1500} />
      <S><FoodOnTable y={1530} /></S>
    </Camera><Words ls={[l]} subsY={1250} /></>);
  },
  41: ({d}) => {
    const f = useCurrentFrame(); const bx = tween(f, d * 0.3, d * 0.7, 1300, 840);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <BG blur={9}><Kitchen /></BG><Dawn />
      <RayV {...at('ray', 470, 900, 3600)} eyes="closed" emotion="neutral" face="smile" tilt={-14} idle={0.4} seed={37} />
      <S><Blanket y={1480} /><Bunny x={bx} y={1500} s={2.6} rot={-10} /></S>
    </Camera></>);
  },
  /* --- клиффхэнгер --- */
  42: ({d}) => (<><AbsoluteFill style={{background: '#000'}} /><BigText lines={[['NEXT NIGHT', '#fff']]} at={2} y={880} size={130} /></>),
  43: ({d}) => {
    const [l] = shotLines(43); const p = at('carl', 330, 760, 2300); const e = rp(p, 132, 112);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><CarlOffice feed={<CCTVFeed />} /></BG>
      <R name="carl" {...p} talk={talk(l)} emotion="angry" eyes="half" seed={43} />
      <S><g transform={`translate(${e.x - 30},${e.y - 40}) rotate(-12)`}><rect x="-40" y="-90" width="80" height="180" rx="16" fill="#111" stroke={O} strokeWidth="6" /></g>
</S>
    </Camera><Words ls={[l]} /></>);
  },
  44: ({d}) => {
    const [l] = shotLines(44); const f = useCurrentFrame(); const p = at('carl', 540, 860, 3300); const e = rp(p, 132, 112);
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={9}><CarlOffice feed={<CCTVFeed />} /></BG>
      <R name="carl" {...p} talk={talk(l)} emotion="angry" eyes="half" face={l && f > l.to ? 'smile' : undefined} seed={44} />
      <S><g transform={`translate(${e.x - 40},${e.y - 50}) rotate(-12)`}><rect x="-60" y="-130" width="120" height="260" rx="22" fill="#111" stroke={O} strokeWidth="8" /></g></S>
    </Camera><Words ls={[l]} /></>);
  },
  45: ({d}) => {
    const f = useCurrentFrame(); const op = tween(f, 4, 22, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.06]}><LockerOpen open={op} /></Camera>);
  },
  46: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, d, 0, 1); const sh = Math.sin(f * 1.7) * 10 + (rand(f) - 0.5) * 8;
    return (<Camera dur={d} zoom={[1.04, 1.14]} origin="50% 60%">
      <LockerOpen open={1} />
      <S><BigHand x={540 + sh} y={2350 - k * 600} s={1.3} rot={0} /></S>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, transparent 30%, rgba(0,0,0,${0.3 + 0.2 * Math.sin(f / 4)}) 100%)`}} />
    </Camera>);
  },
  47: ({d}) => {
    const f = useCurrentFrame(); const p = at('ray', 540, 900, 5200);
    const eyes = [rp(p, 162, 104.5), rp(p, 198, 104.5)]; const r = (5.4 * p.h) / 520;
    return (<>
      <Camera dur={d} zoom={[1, 1.12]}>
        <S><rect width="1080" height="1920" fill="#1f252c" /></S>
        <RayV {...p} emotion="worried" eyes="wide" idle={0} seed={47} />
        <S>{eyes.map((e, i) => (
          <g key={i} transform={`translate(${e.x},${e.y}) scale(${r / 60})`} opacity=".85">
            <path d="M-12 30 V-6 Q-12 -14 -4 -18 V-34 H4 V-18 Q12 -14 12 -6 V30 Z" fill="#d98a2a" />
          </g>
        ))}</S>
      </Camera>
      <EndCard from={40} next={3} question={<>Will he take <span style={{color: YELLOW}}>the drink?</span> 👇</>} />
    </>);
  },
};

const CrashMini: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const k = tween(f, 0, d * 0.6, 0.3, 1.3);
  return (<>
    <Camera dur={d} zoom={[1.1, 1.3]} shake={30}>
      <BG><RoadFront t={120} /></BG>
      <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 55%'}}><TruckFront glare={1} /></AbsoluteFill>
    </Camera>
    <Shards at={Math.round(d * 0.5)} /><Flash at={Math.round(d * 0.5)} len={8} />
  </>);
};
const LogW: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return <Logbook write={tween(f, 4, d * 0.7, 0, 1)} />;
};
const MissedPlaque: React.FC = () => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 8;
  return (
    <div style={{marginTop: 70, transform: `scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: YELLOW, color: '#111', fontSize: 52, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>Missed Episode 1? ▶ Watch it first</div>
      <div style={{fontSize: 120, marginTop: 20, transform: `translateY(${b}px)`}}>⬇️</div>
    </div>
  );
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX: Record<number, Cue[]> = {
  1: [[0, 'whoosh', 0.4]],
  2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]],
  3: [[4, 'pop', 0.5]], 5: [[5, 'slam', 1], [0, 'wind', 0.3]],
  11: [[0, 'wind', 0.4], [2, 'honk', 0.9]], 12: [[0, 'wind', 0.2]], 14: [[8, 'clink', 0.5]], 15: [[6, 'water', 0.25]],
  17: [[0, 'wind', 0.3]], 18: [[0, 'hum', 0.6], [10, 'forklift', 0.5]], 19: [[0, 'hum', 0.3]], 20: [[4, 'paper', 0.6]],
  21: [[0, 'hum', 0.3], [12, 'hit', 0.2], [52, 'hit', 0.2]], 22: [[0, 'tick', 0.6], [12, 'tick', 0.6]], 23: [[0, 'paper', 0.5], [-30, 'pop', 0.7]],
  24: [[0, 'hum', 0.25], [-40, 'slam', 0.5], [-30, 'engine', 0.8]], 25: [[0, 'whoosh', 0.5]], 26: [[8, 'pop', 0.6], [16, 'jackpot', 0.25]],
  27: [[-30, 'paper', 0.5]], 28: [[16, 'shutter', 0.9]], 33: [[0, 'buzzer', 0.6]], 35: [[6, 'paper', 0.4], [24, 'paper', 0.4]],
  36: [[0, 'keys', 0.6], [6, 'click', 0.5]], 38: [[0, 'whoosh', 0.3]], 42: [[0, 'drone', 0.9]], 43: [[0, 'hum', 0.25]],
  45: [[3, 'creak', 0.8]], 46: [[0, 'heart', 0.9]], 47: [[0, 'heart', 0.6], [40, 'hit', 0.9]],
};
const speaking = (frame: number) => LINES.some((l) => !l.missing && frame >= l.start * FPS - 6 && frame <= l.end * FPS + 6);
const TENSE = SHOTS.find((s) => s.shot === 42)!.from;

export const Ep02: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s) => {
      const C = SHOT[s.shot];
      return C ? (
        <Sequence key={s.shot} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
          <C d={s.frames} />
          {s.shot !== 2 && s.shot !== 42 ? <Grade vignette={s.shot >= 43 ? 0.62 : 0.42} /> : null}
          {(SFX[s.shot] ?? []).map(([t, name, vol = 0.7], i) => (
            <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
          ))}
        </Sequence>
      ) : null;
    })}
    {LINES.filter((l) => !l.missing).map((l) => (
      <Sequence key={l.line} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep02/lines/${l.line}.wav`)} /></Sequence>
    ))}
    <Sequence from={0} durationInFrames={TENSE + 10}><Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f) ? 0.09 : 0.2) * interpolate(f, [0, 30, TENSE - 20, TENSE], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
  </AbsoluteFill>
);
